package sdk

import "testing"

func TestStubHostBridge(t *testing.T) {
	Log(LogInfo, "hello-ticker initialized")
	if rc := KVSet("headline", "Benvenuti in WhySignage"); rc != 0 {
		t.Fatalf("expected rc 0, got %d", rc)
	}
	got, ok := KVGet("headline")
	if !ok || got != "Benvenuti in WhySignage" {
		t.Fatalf("unexpected kv value: %q (%v)", got, ok)
	}
	if rc := EmitEvent("ticker.ready", `{"ok":true}`); rc != 0 {
		t.Fatalf("expected emit rc 0, got %d", rc)
	}
	SetStubHTTPHandler(func(method, targetURL, body string) (string, error) {
		return `{"method":"` + method + `","url":"` + targetURL + `"}`, nil
	})
	defer SetStubHTTPHandler(nil)
	resp, err := HTTPFetch("GET", "https://example.invalid/api", "")
	if err != nil {
		t.Fatalf("expected HTTPFetch to succeed, got %v", err)
	}
	if resp != `{"method":"GET","url":"https://example.invalid/api"}` {
		t.Fatalf("unexpected HTTPFetch response: %q", resp)
	}
}
