package ru.klapp.guide;

import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.graphics.Color;
import android.provider.CalendarContract;
import android.view.Window;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Цвет фона под системными панелями: красный на заставке, затем белый (или тёмный) в справочнике. */
@CapacitorPlugin(name = "SystemBars")
public class SystemBarsPlugin extends Plugin {
    @PluginMethod
    public void setColor(PluginCall call) {
        final String color = call.getString("color", "#FFFFFF");
        final boolean lightIcons = Boolean.TRUE.equals(call.getBoolean("lightIcons", false));
        getActivity().runOnUiThread(() -> {
            try {
                int c = Color.parseColor(color);
                Window w = getActivity().getWindow();
                w.getDecorView().setBackgroundColor(c);
                w.setStatusBarColor(c);
                w.setNavigationBarColor(c);
                WindowInsetsControllerCompat ic = WindowCompat.getInsetsController(w, w.getDecorView());
                ic.setAppearanceLightStatusBars(!lightIcons);
                ic.setAppearanceLightNavigationBars(!lightIcons);
                call.resolve();
            } catch (Exception e) {
                call.reject(e.getMessage());
            }
        });
    }
    /** 4.44: «В календарь» — сразу открыть календарь телефона с готовым событием (вместо файла .ics). */
    @PluginMethod
    public void addEvent(PluginCall call) {
        try {
            long begin = (long) call.getDouble("begin", 0d).doubleValue();
            long end = (long) call.getDouble("end", 0d).doubleValue();
            boolean allDay = Boolean.TRUE.equals(call.getBoolean("allDay", false));
            Intent i = new Intent(Intent.ACTION_INSERT).setData(CalendarContract.Events.CONTENT_URI)
                .putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME, begin)
                .putExtra(CalendarContract.EXTRA_EVENT_END_TIME, end)
                .putExtra(CalendarContract.EXTRA_EVENT_ALL_DAY, allDay)
                .putExtra(CalendarContract.Events.TITLE, call.getString("title", ""))
                .putExtra(CalendarContract.Events.DESCRIPTION, call.getString("desc", ""));
            getActivity().startActivity(i);
            call.resolve();
        } catch (ActivityNotFoundException e) {
            call.reject("no-calendar");
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }
}
