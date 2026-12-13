package sdk

import (
	"encoding/json"
	"errors"
	"fmt"
	"net/url"
	"path"
	"strconv"
	"strings"
)

// ConfiguredSetting reads the scoped configuration provided by the host. Event
// attributes must never be supplied as configuration overrides.
func ConfiguredSetting(keys ...string) string {
	for _, key := range keys {
		if val, ok := KVGet(key); ok && strings.TrimSpace(val) != "" {
			return strings.TrimSpace(val)
		}
	}
	return ""
}

// ConfiguredEndpoint validates a host-provided integration URL. Endpoints carrying
// credentials must use TLS; the host separately enforces egress policy.
func ConfiguredEndpoint(raw string, credentialed bool) (*url.URL, error) {
	u, err := url.Parse(raw)
	if err != nil || u.Hostname() == "" || u.User != nil || u.Fragment != "" ||
		(u.Scheme != "https" && (u.Scheme != "http" || credentialed)) {
		return nil, errors.New("invalid or insecure configured endpoint")
	}
	return u, nil
}

// ConnectorEvent is a shallow projection of host event metadata, not arbitrary event bodies.
type ConnectorEvent struct {
	Name       string `json:"name"`
	DeviceID   string `json:"device_id,omitempty"`
	RuleID     string `json:"rule_id,omitempty"`
	OverrideID string `json:"override_id,omitempty"`
	AssetID    string `json:"asset_id,omitempty"`
	Source     string `json:"source,omitempty"`
	Severity   string `json:"severity,omitempty"`
	Count      uint32 `json:"count,omitempty"`
}

func ReadConnectorEvent(raw string) (ConnectorEvent, error) {
	var event ConnectorEvent
	if len(raw) > 256<<10 || json.Unmarshal([]byte(raw), &event) != nil {
		return ConnectorEvent{}, errors.New("invalid connector event")
	}
	event.Name = strings.TrimSpace(event.Name)
	if event.Name == "" || len(event.Name) > 80 {
		return ConnectorEvent{}, errors.New("invalid connector event name")
	}
	for _, v := range []string{event.DeviceID, event.RuleID, event.OverrideID, event.AssetID, event.Source, event.Severity} {
		if len(v) > 256 {
			return ConnectorEvent{}, errors.New("invalid connector event metadata")
		}
	}
	return event, nil
}

func ConnectorEventAllowed(filter, eventName string) bool {
	for _, allowed := range strings.Split(filter, ",") {
		if v := strings.TrimSpace(allowed); v == "*" || v == eventName {
			return true
		}
	}
	return false
}

// WebDAVCollectionPath stays under the configured path; it does not accept a URL.
func WebDAVCollectionPath(base *url.URL, folder string) (*url.URL, error) {
	out := *base
	folder = strings.Trim(folder, "/")
	if folder == "" || strings.HasSuffix(strings.TrimRight(base.Path, "/"), "/"+folder) {
		return &out, nil
	}
	if strings.ContainsAny(folder, `\?#`) {
		return nil, errors.New("invalid WebDAV folder")
	}
	for _, segment := range strings.Split(folder, "/") {
		if segment == "" || segment == "." || segment == ".." {
			return nil, errors.New("invalid WebDAV folder")
		}
	}
	out.Path = strings.TrimRight(out.Path, "/") + "/" + folder
	out.RawPath = ""
	return &out, nil
}

// WebDAVMediaPath confines listings to the approved origin and collection path.
func WebDAVMediaPath(collection *url.URL, href string) (*url.URL, string, error) {
	ref, err := url.Parse(strings.TrimSpace(href))
	if err != nil || ref.User != nil || ref.Fragment != "" || strings.Contains(ref.Path, `\`) {
		return nil, "", errors.New("invalid WebDAV reference")
	}
	base := *collection
	base.Path = strings.TrimRight(base.Path, "/") + "/"
	base.RawPath = ""
	resolved := base.ResolveReference(ref)
	if resolved.Scheme != base.Scheme || !strings.EqualFold(resolved.Host, base.Host) ||
		!strings.HasPrefix(path.Clean(resolved.Path), strings.TrimRight(path.Clean(base.Path), "/")+"/") ||
		strings.HasSuffix(resolved.Path, "/") {
		return nil, "", errors.New("WebDAV reference is outside the configured collection")
	}
	switch strings.ToLower(path.Ext(resolved.Path)) {
	case ".mp4", ".webm", ".png", ".jpg", ".jpeg", ".webp", ".pdf", ".mp3", ".wav":
		return resolved, path.Base(resolved.Path), nil
	default:
		return nil, "", errors.New("unsupported WebDAV media type")
	}
}

// ConnectorStatus emits only operational results, never event payloads, URLs, credentials or filenames.
func ConnectorStatus(ok, completed bool, total, imported int) string {
	return fmt.Sprintf(`{"ok":%s,"fetched":%s,"files_count":%d,"ingested_count":%d}`,
		strconv.FormatBool(ok), strconv.FormatBool(completed), total, imported)
}
