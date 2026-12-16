package com.vignify.app;

import android.app.WallpaperManager;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.media.MediaScannerConnection;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.provider.MediaStore;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

@CapacitorPlugin(name = "VignifyWallpaper")
public class VignifyWallpaperPlugin extends Plugin {

    private static final int CONNECT_TIMEOUT_MS = 15000;
    private static final int READ_TIMEOUT_MS = 20000;
    private static final int MAX_IMAGE_BYTES = 25 * 1024 * 1024;
    private final ExecutorService executor = Executors.newCachedThreadPool();

    @PluginMethod
    public void downloadWallpaper(PluginCall call) {
        String rawUrl = call.getString("url", "");
        String rawFilename = call.getString("filename", "vignify-wallpaper.jpg");

        if (!isAllowedWallpaperSource(rawUrl)) {
            call.reject("Invalid wallpaper source.");
            return;
        }

        String safeFilename = sanitizeFilename(rawFilename);

        executor.execute(() -> {
            try {
                ImagePayload payload = fetchWallpaperBytes(getContext(), rawUrl);
                String savedTo = saveToGallery(getContext(), payload.bytes, safeFilename, payload.mimeType);
                JSObject result = new JSObject();
                result.put("savedTo", savedTo);
                call.resolve(result);
            } catch (SecurityException secEx) {
                call.reject("Storage permission is required on this Android version to save wallpapers.", secEx);
            } catch (Exception ex) {
                call.reject("Unable to download wallpaper: " + ex.getMessage(), ex);
            }
        });
    }

    @PluginMethod
    public void setWallpaper(PluginCall call) {
        String rawUrl = call.getString("url", "");
        String target = call.getString("target", "both");

        if (!isAllowedWallpaperSource(rawUrl)) {
            call.reject("Invalid wallpaper source.");
            return;
        }

        final int flags;
        if ("home".equals(target)) {
            flags = WallpaperManager.FLAG_SYSTEM;
        } else if ("lock".equals(target)) {
            flags = WallpaperManager.FLAG_LOCK;
        } else {
            flags = WallpaperManager.FLAG_SYSTEM | WallpaperManager.FLAG_LOCK;
            target = "both";
        }

        final String finalTarget = target;

        executor.execute(() -> {
            Bitmap bitmap = null;
            try {
                ImagePayload payload = fetchWallpaperBytes(getContext(), rawUrl);
                bitmap = BitmapFactory.decodeByteArray(payload.bytes, 0, payload.bytes.length);
                if (bitmap == null) {
                    call.reject("Unable to decode wallpaper image.");
                    return;
                }

                WallpaperManager manager = WallpaperManager.getInstance(getContext());
                manager.setBitmap(bitmap, null, true, flags);

                JSObject result = new JSObject();
                result.put("appliedTo", finalTarget);
                call.resolve(result);
            } catch (Exception ex) {
                call.reject("Unable to set wallpaper: " + ex.getMessage(), ex);
            } finally {
                if (bitmap != null && !bitmap.isRecycled()) {
                    bitmap.recycle();
                }
            }
        });
    }

    @PluginMethod
    public void openWallpaperChooser(PluginCall call) {
        String rawUrl = call.getString("url", "");
        if (!isAllowedWallpaperSource(rawUrl)) {
            call.reject("Invalid wallpaper source.");
            return;
        }

        executor.execute(() -> {
            try {
                Context context = getContext();
                ImagePayload payload = fetchWallpaperBytes(context, rawUrl);
                String ext = payload.mimeType.contains("png") ? ".png" : ".jpg";
                File cacheFile = new File(context.getCacheDir(), "vignify-wallpaper-apply" + ext);
                try (FileOutputStream fos = new FileOutputStream(cacheFile)) {
                    fos.write(payload.bytes);
                }

                Uri contentUri = FileProvider.getUriForFile(
                    context,
                    context.getPackageName() + ".fileprovider",
                    cacheFile
                );

                Intent intent;
                try {
                    intent = WallpaperManager.getInstance(context).getCropAndSetWallpaperIntent(contentUri);
                } catch (IllegalArgumentException ignored) {
                    Intent attach = new Intent(Intent.ACTION_ATTACH_DATA);
                    attach.setDataAndType(contentUri, payload.mimeType);
                    attach.putExtra("mimeType", payload.mimeType);
                    attach.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    intent = Intent.createChooser(attach, "Set wallpaper via");
                }

                intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
                context.startActivity(intent);

                JSObject result = new JSObject();
                result.put("opened", true);
                call.resolve(result);
            } catch (Exception ex) {
                call.reject("Unable to open system wallpaper chooser: " + ex.getMessage(), ex);
            }
        });
    }

    @PluginMethod
    public void syncWidgetConfig(PluginCall call) {
        String widgetTitle = call.getString("widgetTitle", "Glass Clock Widget");
        String customLabel = call.getString("customLabel", "Vignify Studio");
        String accentHex = call.getString("accentHex", "#C084FC");
        String timeFormat = call.getString("timeFormat", "12h");
        String size = call.getString("size", "4x2");

        try {
            Context context = getContext();
            VignifyWidgetProvider.saveConfig(
                context,
                widgetTitle,
                customLabel,
                accentHex,
                timeFormat,
                size
            );
            JSObject result = new JSObject();
            result.put("synced", true);
            call.resolve(result);
        } catch (Exception ex) {
            call.reject("Unable to sync widget configuration: " + ex.getMessage(), ex);
        }
    }

    @PluginMethod
    public void requestPinWidget(PluginCall call) {
        String widgetTitle = call.getString("widgetTitle", "Glass Clock Widget");
        String customLabel = call.getString("customLabel", "Vignify Studio");
        String accentHex = call.getString("accentHex", "#C084FC");
        String timeFormat = call.getString("timeFormat", "12h");
        String size = call.getString("size", "4x2");

        try {
            Context context = getContext();
            VignifyWidgetProvider.saveConfig(
                context,
                widgetTitle,
                customLabel,
                accentHex,
                timeFormat,
                size
            );

            JSObject result = new JSObject();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                AppWidgetManager manager = AppWidgetManager.getInstance(context);
                if (manager != null && manager.isRequestPinAppWidgetSupported()) {
                    ComponentName provider = new ComponentName(context, VignifyWidgetProvider.class);
                    boolean requested = manager.requestPinAppWidget(provider, null, null);
                    result.put("supported", true);
                    result.put("requested", requested);
                    result.put(
                        "message",
                        requested
                            ? "Android widget pin dialog opened. Tap Add to place on your home screen."
                            : "Launcher did not accept direct pin request. Use the manual Widget Picker steps below."
                    );
                    call.resolve(result);
                    return;
                }
            }

            result.put("supported", false);
            result.put("requested", false);
            result.put(
                "message",
                "Direct app-pinning is unavailable on this Android version or launcher. Add Vignify via your home-screen Widgets picker."
            );
            call.resolve(result);
        } catch (Exception ex) {
            call.reject("Unable to request widget pin: " + ex.getMessage(), ex);
        }
    }

    @PluginMethod
    public void openLiveWallpaperPicker(PluginCall call) {
        try {
            Context context = getContext();
            Intent intent = new Intent(WallpaperManager.ACTION_LIVE_WALLPAPER_CHOOSER);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(intent);

            JSObject result = new JSObject();
            result.put("opened", true);
            result.put("message", "Opened Android Live Wallpaper Picker.");
            call.resolve(result);
        } catch (Exception ex) {
            JSObject result = new JSObject();
            result.put("opened", false);
            result.put(
                "message",
                "This device's OEM ROM hides the standard live wallpaper picker. Follow the Xiaomi/Samsung gallery steps below or apply the keyframe directly."
            );
            call.resolve(result);
        }
    }

    @PluginMethod
    public void openSystemControlPanel(PluginCall call) {
        String panel = call.getString("panel", "volume");
        try {
            Context context = getContext();
            String action;
            if ("internet".equals(panel)) {
                action = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q
                    ? Settings.Panel.ACTION_INTERNET_CONNECTIVITY
                    : Settings.ACTION_WIFI_SETTINGS;
            } else if ("display".equals(panel)) {
                action = Settings.ACTION_DISPLAY_SETTINGS;
            } else {
                action = Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q
                    ? Settings.Panel.ACTION_VOLUME
                    : Settings.ACTION_SOUND_SETTINGS;
            }

            Intent intent = new Intent(action);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(intent);

            JSObject result = new JSObject();
            result.put("opened", true);
            result.put("message", "Opened Android system " + panel + " controls panel.");
            call.resolve(result);
        } catch (Exception ex) {
            JSObject result = new JSObject();
            result.put("opened", false);
            result.put(
                "message",
                "Unable to launch this system panel directly on your OEM build. Open Settings manually."
            );
            call.resolve(result);
        }
    }

    @Override
    protected void handleOnDestroy() {
        executor.shutdownNow();
        super.handleOnDestroy();
    }

    private static boolean isAllowedHttpUrl(String value) {
        if (value == null) return false;
        String lower = value.trim().toLowerCase(Locale.US);
        return lower.startsWith("https://") || lower.startsWith("http://");
    }

    private static boolean isBundledAssetPath(String value) {
        if (value == null) return false;
        String trimmed = value.trim();
        if (!trimmed.startsWith("/images/")) return false;
        if (trimmed.contains("..") || trimmed.contains("\\") || trimmed.contains("?")) return false;
        return trimmed.toLowerCase(Locale.US).matches("^/images/[a-zA-Z0-9._/-]+\\.(jpg|jpeg|png|webp)$");
    }

    private static boolean isAllowedWallpaperSource(String value) {
        return isAllowedHttpUrl(value) || isBundledAssetPath(value);
    }

    private static ImagePayload fetchWallpaperBytes(Context context, String rawUrl) throws IOException {
        if (isBundledAssetPath(rawUrl)) {
            String assetPath = "public" + rawUrl.trim();
            String lower = assetPath.toLowerCase(Locale.US);
            String mimeType = lower.endsWith(".png")
                ? "image/png"
                : lower.endsWith(".webp")
                    ? "image/webp"
                    : "image/jpeg";
            try (InputStream input = context.getAssets().open(assetPath);
                 ByteArrayOutputStream output = new ByteArrayOutputStream()) {
                byte[] buffer = new byte[8192];
                int read;
                while ((read = input.read(buffer)) != -1) {
                    output.write(buffer, 0, read);
                }
                return new ImagePayload(output.toByteArray(), mimeType);
            }
        }
        return fetchImageBytes(rawUrl);
    }

    private static String sanitizeFilename(String input) {
        String cleaned = input == null ? "" : input.replaceAll("[^a-zA-Z0-9._-]", "-");
        if (cleaned.isEmpty()) {
            cleaned = "vignify-wallpaper.jpg";
        }
        if (!cleaned.toLowerCase(Locale.US).matches(".*\\.(jpg|jpeg|png|webp|avif)$")) {
            cleaned = cleaned + ".jpg";
        }
        return cleaned;
    }

    private static ImagePayload fetchImageBytes(String urlStr) throws IOException {
        HttpURLConnection connection = null;
        try {
            URL url = new URL(urlStr);
            connection = (HttpURLConnection) url.openConnection();
            connection.setConnectTimeout(CONNECT_TIMEOUT_MS);
            connection.setReadTimeout(READ_TIMEOUT_MS);
            connection.setInstanceFollowRedirects(true);
            connection.connect();

            int status = connection.getResponseCode();
            if (status < 200 || status >= 300) {
                throw new IOException("HTTP " + status);
            }

            String contentType = connection.getContentType();
            String mimeType = (contentType != null && contentType.startsWith("image/"))
                ? contentType.split(";")[0].trim()
                : "image/jpeg";

            try (InputStream input = connection.getInputStream();
                 ByteArrayOutputStream output = new ByteArrayOutputStream()) {
                byte[] buffer = new byte[8192];
                int total = 0;
                int read;
                while ((read = input.read(buffer)) != -1) {
                    total += read;
                    if (total > MAX_IMAGE_BYTES) {
                        throw new IOException("Image exceeds 25 MB limit.");
                    }
                    output.write(buffer, 0, read);
                }
                return new ImagePayload(output.toByteArray(), mimeType);
            }
        } finally {
            if (connection != null) {
                connection.disconnect();
            }
        }
    }

    private static String saveToGallery(
        Context context,
        byte[] bytes,
        String filename,
        String mimeType
    ) throws IOException {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            ContentResolver resolver = context.getContentResolver();
            ContentValues values = new ContentValues();
            values.put(MediaStore.Images.Media.DISPLAY_NAME, filename);
            values.put(MediaStore.Images.Media.MIME_TYPE, mimeType);
            values.put(MediaStore.Images.Media.RELATIVE_PATH, Environment.DIRECTORY_PICTURES + "/Vignify");
            values.put(MediaStore.Images.Media.IS_PENDING, 1);

            Uri uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values);
            if (uri == null) {
                throw new IOException("Failed to create MediaStore entry.");
            }

            try (OutputStream out = resolver.openOutputStream(uri)) {
                if (out == null) {
                    throw new IOException("Failed to open output stream.");
                }
                out.write(bytes);
            }

            values.clear();
            values.put(MediaStore.Images.Media.IS_PENDING, 0);
            resolver.update(uri, values, null, null);
            return "Pictures/Vignify/" + filename;
        }

        File picturesDir = Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_PICTURES);
        File targetDir = new File(picturesDir, "Vignify");
        if (!targetDir.exists() && !targetDir.mkdirs()) {
            File appPictures = context.getExternalFilesDir(Environment.DIRECTORY_PICTURES);
            if (appPictures == null) {
                throw new IOException("External storage unavailable.");
            }
            targetDir = new File(appPictures, "Vignify");
            if (!targetDir.exists() && !targetDir.mkdirs()) {
                throw new IOException("Unable to create destination directory.");
            }
        }

        File outFile = new File(targetDir, filename);
        try (FileOutputStream fos = new FileOutputStream(outFile)) {
            fos.write(bytes);
        }

        MediaScannerConnection.scanFile(
            context,
            new String[] { outFile.getAbsolutePath() },
            new String[] { mimeType },
            null
        );
        return outFile.getAbsolutePath();
    }

    private static final class ImagePayload {
        final byte[] bytes;
        final String mimeType;

        ImagePayload(byte[] bytes, String mimeType) {
            this.bytes = bytes;
            this.mimeType = mimeType;
        }
    }
}
