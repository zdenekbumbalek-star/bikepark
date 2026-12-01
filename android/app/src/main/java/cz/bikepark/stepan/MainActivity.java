package cz.bikepark.stepan;

import android.app.Activity;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/* Samostatná aplikace Bikepark: zobrazuje webovou verzi ve vlastním WebView,
   takže běží i když je Chrome pozastavený ve Family Linku. */
public class MainActivity extends Activity {
  static final String HOST = "zdenekbumbalek-star.github.io";
  static final String START = "https://" + HOST + "/bikepark/?app=1";
  WebView wv;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().setStatusBarColor(Color.parseColor("#14291b"));
    wv = new WebView(this);
    wv.setBackgroundColor(Color.parseColor("#14291b"));
    WebSettings s = wv.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    wv.setWebChromeClient(new WebChromeClient());
    wv.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (HOST.equals(u.getHost())) return false;
        try {
          Intent i = "intent".equals(u.getScheme())
              ? Intent.parseUri(u.toString(), Intent.URI_INTENT_SCHEME)
              : new Intent(Intent.ACTION_VIEW, u);
          startActivity(i);
        } catch (Exception e) { /* nic k otevření */ }
        return true;
      }
    });
    setContentView(wv);
    if (b != null) wv.restoreState(b); else wv.loadUrl(START);
  }
  @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); wv.saveState(o); }
  @Override public void onBackPressed() { if (wv.canGoBack()) wv.goBack(); else super.onBackPressed(); }
}
