package sdk

import (
	"bytes"
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"encoding/xml"
	"io"
	"strings"
)

// SignWebhookPayloadHMAC computes a sha256=<hex> signature over timestamp and JSON payload.
func SignWebhookPayloadHMAC(secret, timestamp, body string) string {
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(timestamp))
	mac.Write([]byte("."))
	mac.Write([]byte(body))
	return "sha256=" + hex.EncodeToString(mac.Sum(nil))
}

// BuildBasicAuthHeader encodes HTTP Basic credentials for WebDAV/CalDAV hosts.
func BuildBasicAuthHeader(username, password string) string {
	token := base64.StdEncoding.EncodeToString([]byte(username + ":" + password))
	return "Basic " + token
}

// DefaultWebDAVPropfindBody returns a standard Depth: 1 WebDAV PROPFIND request body.
func DefaultWebDAVPropfindBody() string {
	return `<?xml version="1.0" encoding="utf-8"?><d:propfind xmlns:d="DAV:"><d:prop><d:getlastmodified/><d:getcontentlength/><d:getcontenttype/><d:getetag/></d:prop></d:propfind>`
}

// ParseWebDAVPropfindHrefs parses unique resource href paths from a WebDAV PROPFIND XML multistatus response.
func ParseWebDAVPropfindHrefs(xmlBody string) ([]string, error) {
	dec := xml.NewDecoder(bytes.NewBufferString(xmlBody))
	seen := make(map[string]struct{})
	var hrefs []string
	inHref := false
	for {
		tok, err := dec.Token()
		if err == io.EOF {
			break
		}
		if err != nil {
			return nil, err
		}
		switch t := tok.(type) {
		case xml.StartElement:
			if strings.EqualFold(t.Name.Local, "href") {
				inHref = true
			}
		case xml.EndElement:
			if strings.EqualFold(t.Name.Local, "href") {
				inHref = false
			}
		case xml.CharData:
			if inHref {
				val := strings.TrimSpace(string(t))
				if val != "" {
					if _, exists := seen[val]; !exists {
						seen[val] = struct{}{}
						hrefs = append(hrefs, val)
					}
				}
			}
		}
	}
	return hrefs, nil
}
