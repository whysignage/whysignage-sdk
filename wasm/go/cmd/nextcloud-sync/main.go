//go:build wasm

package main

import (
	sdk "github.com/whysignage/whysignage-sdk/wasm/go"
)

func init() { sdk.RegisterEventHandler("*", handleEvent) }

//go:wasmexport plugin_init
func plugin_init() int32 {
	sdk.KVSet("status", "ready")
	sdk.EmitEvent("nextcloud.sync.ready", `{"protocol":"webdav","method":"PROPFIND","status":"ready"}`)
	return 0
}

func handleEvent(payload string) int32 {
	event, err := sdk.ReadConnectorEvent(payload)
	if err != nil {
		return -1
	}
	if !sdk.ConnectorEventAllowed("nextcloud.sync,nextcloud_sync,sync", event.Name) {
		return 0
	}
	target := sdk.ConfiguredSetting("webdav_url", "nc.webdav_url", "sync_url")
	if target == "" {
		sdk.EmitEvent("nextcloud.sync.completed", sdk.ConnectorStatus(true, false, 0, 0))
		return 0
	}
	username := sdk.ConfiguredSetting("username", "nc.username")
	password := sdk.ConfiguredSetting("app_password", "nc.app_password")
	if (username == "") != (password == "") {
		sdk.Log(sdk.LogError, "nextcloud requires both credential fields")
		return -1
	}
	base, err := sdk.ConfiguredEndpoint(target, true)
	if err != nil {
		sdk.Log(sdk.LogError, "nextcloud requires a valid HTTPS WebDAV endpoint")
		return -1
	}
	collection, err := sdk.WebDAVCollectionPath(base, sdk.ConfiguredSetting("remote_path", "nc.remote_path"))
	if err != nil {
		sdk.Log(sdk.LogError, "nextcloud WebDAV collection is invalid")
		return -1
	}
	headers := map[string]string{"Depth": "1", "Content-Type": "application/xml; charset=utf-8"}
	if username != "" {
		headers["Authorization"] = sdk.BuildBasicAuthHeader(username, password)
	}
	resp, err := sdk.HTTPFetchWithHeaders("PROPFIND", collection.String(), headers, sdk.DefaultWebDAVPropfindBody())
	if err != nil {
		sdk.Log(sdk.LogError, "nextcloud listing request failed")
		return -1
	}
	hrefs, err := sdk.ParseWebDAVPropfindHrefs(resp)
	if err != nil {
		sdk.Log(sdk.LogError, "nextcloud returned an invalid WebDAV listing")
		return -1
	}
	const maxImports = 32
	ingested, attempts := 0, 0
	seen := map[string]bool{}
	for _, href := range hrefs {
		if attempts >= maxImports {
			break
		}
		media, title, err := sdk.WebDAVMediaPath(collection, href)
		if err != nil || seen[media.String()] {
			continue
		}
		seen[media.String()] = true
		attempts++
		if sdk.IngestMedia(media.String(), title) == 0 {
			ingested++
		}
	}
	sdk.EmitEvent("nextcloud.sync.completed", sdk.ConnectorStatus(true, true, len(hrefs), ingested))
	return 0
}

func main() {}
