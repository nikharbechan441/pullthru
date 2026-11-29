package com.pullthru.za;

import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.Toast;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.SystemBarStyle;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.BridgeActivity;
import com.google.android.play.core.review.ReviewInfo;
import com.google.android.play.core.review.ReviewManager;
import com.google.android.play.core.review.ReviewManagerFactory;

public class MainActivity extends BridgeActivity {
    private long lastBackPressTime = 0L;
    private static final long EXIT_CONFIRM_WINDOW_MS = 2000L;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        SplashScreen.installSplashScreen(this);
        EdgeToEdge.enable(
            this,
            SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT),
            SystemBarStyle.light(Color.TRANSPARENT, Color.TRANSPARENT)
        );
        super.onCreate(savedInstanceState);

        WebView initialWebView = getBridge() != null ? getBridge().getWebView() : null;
        if (initialWebView != null) {
            initialWebView.setBackgroundColor(Color.parseColor("#FAF8F5"));
            initialWebView.setOverScrollMode(View.OVER_SCROLL_NEVER);
            initialWebView.setVerticalScrollBarEnabled(false);
            initialWebView.setHorizontalScrollBarEnabled(false);
            initialWebView.getSettings().setSupportZoom(false);
            initialWebView.getSettings().setBuiltInZoomControls(false);
            initialWebView.getSettings().setDisplayZoomControls(false);
            initialWebView.addJavascriptInterface(new NativeReviewBridge(), "PullThruNativeReview");
        }

        handleDeepLinkIntent(getIntent());

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView webView = getBridge() != null ? getBridge().getWebView() : null;
                if (webView != null && webView.canGoBack()) {
                    webView.goBack();
                    return;
                }

                long now = System.currentTimeMillis();
                if (now - lastBackPressTime < EXIT_CONFIRM_WINDOW_MS) {
                    setEnabled(false);
                    getOnBackPressedDispatcher().onBackPressed();
                } else {
                    lastBackPressTime = now;
                    Toast.makeText(
                        MainActivity.this,
                        "Press Back again to exit PullThru",
                        Toast.LENGTH_SHORT
                    ).show();
                }
            }
        });
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleDeepLinkIntent(intent);
    }

    private void handleDeepLinkIntent(Intent intent) {
        if (intent == null || !Intent.ACTION_VIEW.equals(intent.getAction())) {
            return;
        }
        Uri data = intent.getData();
        if (data == null) {
            return;
        }
        String host = data.getHost();
        if (!"pullthru.co.za".equalsIgnoreCase(host) && !"www.pullthru.co.za".equalsIgnoreCase(host)) {
            return;
        }
        String targetUrl = data.getQueryParameter("source") != null
            ? data.toString()
            : data.buildUpon().appendQueryParameter("source", "play_twa").build().toString();

        WebView webView = getBridge() != null ? getBridge().getWebView() : null;
        if (webView != null) {
            webView.post(() -> webView.loadUrl(targetUrl));
        }
    }

    /**
     * Native Google Play In-App Review API bridge.
     * Invoked strictly after a completed event/RSVP from web JS (never on cold open, never behind an opinion pre-filter).
     */
    private class NativeReviewBridge {
        @JavascriptInterface
        public void requestInAppReview() {
            runOnUiThread(() -> {
                try {
                    ReviewManager manager = ReviewManagerFactory.create(MainActivity.this);
                    manager.requestReviewFlow().addOnCompleteListener(task -> {
                        if (task.isSuccessful() && task.getResult() != null) {
                            ReviewInfo reviewInfo = task.getResult();
                            manager.launchReviewFlow(MainActivity.this, reviewInfo);
                        }
                    });
                } catch (Exception ignored) {
                    // Never crash if Play Services are unavailable on a sideloaded device
                }
            });
        }
    }
}
