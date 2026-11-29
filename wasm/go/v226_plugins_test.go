package sdk

import (
	"testing"
)

func TestHTTPFetchWithHeadersStubAndWebDAVHelpers(t *testing.T) {
	var seenMethod string
	var seenHdrs map[string]string
	SetStubHTTPExHandler(func(method, targetURL string, headers map[string]string, body string) (string, error) {
		seenMethod = method
		seenHdrs = headers
		return `<?xml version="1.0" encoding="utf-8"?>
<d:multistatus xmlns:d="DAV:">
  <d:response><d:href>/remote.php/dav/files/signage/DigitalSignage/</d:href></d:response>
  <d:response><d:href>/remote.php/dav/files/signage/DigitalSignage/promo.mp4</d:href></d:response>
  <d:response><d:href>/remote.php/dav/files/signage/DigitalSignage/menu.pdf</d:href></d:response>
</d:multistatus>`, nil
	})
	defer SetStubHTTPExHandler(nil)

	hdrs := map[string]string{
		"Depth":         "1",
		"Authorization": BuildBasicAuthHeader("signage", "app-pass"),
	}
	body, err := HTTPFetchWithHeaders("PROPFIND", "https://cloud.example/dav", hdrs, DefaultWebDAVPropfindBody())
	if err != nil {
		t.Fatalf("HTTPFetchWithHeaders failed: %v", err)
	}
	if seenMethod != "PROPFIND" || seenHdrs["Depth"] != "1" || seenHdrs["Authorization"] == "" {
		t.Fatalf("unexpected stub request headers/method: %s %#v", seenMethod, seenHdrs)
	}

	hrefs, err := ParseWebDAVPropfindHrefs(body)
	if err != nil {
		t.Fatalf("ParseWebDAVPropfindHrefs failed: %v", err)
	}
	if len(hrefs) != 3 || hrefs[1] != "/remote.php/dav/files/signage/DigitalSignage/promo.mp4" {
		t.Fatalf("unexpected parsed hrefs: %#v", hrefs)
	}

	sig := SignWebhookPayloadHMAC("topsecret", "1732896000", `{"event":"touch"}`)
	if len(sig) != len("sha256=")+64 {
		t.Fatalf("unexpected HMAC signature format: %q", sig)
	}
	if sig2 := SignWebhookPayloadHMAC("topsecret", "1732896000", `{"event":"touch"}`); sig2 != sig {
		t.Fatalf("expected deterministic HMAC signature")
	}
}
