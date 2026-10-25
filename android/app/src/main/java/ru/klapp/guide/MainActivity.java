package ru.klapp.guide;

import android.os.Bundle;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Системная заставка: фирменный красный экран без значка, затем анимация слайда внутри приложения
        SplashScreen.installSplashScreen(this);
        registerPlugin(SystemBarsPlugin.class);
        super.onCreate(savedInstanceState);
        // Системная кнопка «Назад»: шаг назад внутри справочника, на главном экране — выход
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = getBridge() != null ? getBridge().getWebView() : null;
                if (webView != null && webView.canGoBack()) {
                    webView.goBack();
                } else {
                    finish();
                }
            }
        });
    }
}
