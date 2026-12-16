package com.vignify.app;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.view.View;
import android.widget.RemoteViews;

public class VignifyWidgetProvider extends AppWidgetProvider {

    public static final String PREFS_NAME = "VignifyWidgetPrefs";
    public static final String KEY_TITLE = "widget_title";
    public static final String KEY_LABEL = "custom_label";
    public static final String KEY_ACCENT_HEX = "accent_hex";
    public static final String KEY_TIME_FORMAT = "time_format";
    public static final String KEY_SIZE = "widget_size";

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        for (int appWidgetId : appWidgetIds) {
            updateSingleWidget(context, appWidgetManager, appWidgetId);
        }
    }

    public static void saveConfig(
        Context context,
        String widgetTitle,
        String customLabel,
        String accentHex,
        String timeFormat,
        String size
    ) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        prefs
            .edit()
            .putString(KEY_TITLE, widgetTitle != null && !widgetTitle.isEmpty() ? widgetTitle : "Glass Clock Widget")
            .putString(KEY_LABEL, customLabel != null && !customLabel.isEmpty() ? customLabel : "Vignify Studio")
            .putString(KEY_ACCENT_HEX, sanitizeHex(accentHex))
            .putString(KEY_TIME_FORMAT, "24h".equals(timeFormat) ? "24h" : "12h")
            .putString(KEY_SIZE, size != null && !size.isEmpty() ? size : "4x2")
            .apply();
        updateAllWidgets(context);
    }

    public static void updateAllWidgets(Context context) {
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        ComponentName componentName = new ComponentName(context, VignifyWidgetProvider.class);
        int[] ids = manager.getAppWidgetIds(componentName);
        if (ids != null) {
            for (int id : ids) {
                updateSingleWidget(context, manager, id);
            }
        }
    }

    private static void updateSingleWidget(
        Context context,
        AppWidgetManager appWidgetManager,
        int appWidgetId
    ) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE);
        String title = prefs.getString(KEY_TITLE, "Glass Clock Widget");
        String label = prefs.getString(KEY_LABEL, "Vignify Studio");
        String accentHex = sanitizeHex(prefs.getString(KEY_ACCENT_HEX, "#C084FC"));
        String timeFormat = prefs.getString(KEY_TIME_FORMAT, "12h");
        String size = prefs.getString(KEY_SIZE, "4x2");

        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.vignify_home_widget);
        views.setTextViewText(R.id.widget_label, label);
        views.setTextViewText(R.id.widget_subtitle, title + " · " + size);

        try {
            views.setTextColor(R.id.widget_label, Color.parseColor(accentHex));
        } catch (IllegalArgumentException ignored) {
            views.setTextColor(R.id.widget_label, Color.parseColor("#C084FC"));
        }

        boolean use24h = "24h".equals(timeFormat);
        views.setViewVisibility(R.id.widget_clock_12, use24h ? View.GONE : View.VISIBLE);
        views.setViewVisibility(R.id.widget_clock_24, use24h ? View.VISIBLE : View.GONE);

        Intent launchIntent = new Intent(context, MainActivity.class);
        launchIntent.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent pendingIntent = PendingIntent.getActivity(
            context,
            0,
            launchIntent,
            PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );
        views.setOnClickPendingIntent(R.id.vignify_widget_root, pendingIntent);

        appWidgetManager.updateAppWidget(appWidgetId, views);
    }

    private static String sanitizeHex(String rawHex) {
        if (rawHex != null && rawHex.trim().matches("^#[0-9a-fA-F]{6}$")) {
            return rawHex.trim();
        }
        return "#C084FC";
    }
}
