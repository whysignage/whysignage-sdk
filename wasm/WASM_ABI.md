# WhySignage WebAssembly Plugin ABI (`v1`)

I plugin backend di WhySignage vengono eseguiti lato server in una sandbox **Wazero** (`whysignage-core/pkg/plugin`) senza accesso diretto a rete o filesystem dell'host.

## Modulo Host: `"whysignage"`

### Funzioni esportate dall'Host (importate dal Guest)

| Funzione | Firma | Descrizione |
| :--- | :--- | :--- |
| `ws_log` | `(level: i32, ptr: i32, len: i32) -> ()` | Scrive un log strutturato (`0=debug, 1=info, 2=warn, 3=error`). |
| `ws_kv_get` | `(key_ptr: i32, key_len: i32, out_ptr: i32, out_cap: i32) -> i32` | Legge una chiave dallo storage isolato `plugin_<id>_*`. Ritorna byte scritti, `-1` se assente o `-2` se `val_len > out_cap`. |
| `ws_kv_set` | `(key_ptr: i32, key_len: i32, val_ptr: i32, val_len: i32) -> i32` | Scrive una chiave nello storage isolato `plugin_<id>_*`. Ritorna `0` su successo. |
| `ws_emit_event` | `(name_ptr: i32, name_len: i32, payload_ptr: i32, payload_len: i32) -> i32` | Emette un evento verso il bus del server. Ritorna `0` su successo. |
| `ws_http_fetch` | `(method_ptr: i32, method_len: i32, url_ptr: i32, url_len: i32, body_ptr: i32, body_len: i32, out_ptr: i32, out_cap: i32) -> i32` | Esegue HTTP GET/POST pubblico lato host (max body `256KiB`, risposta `1MiB`, timeout `5s`). Ritorna byte scritti, `-2` se `resp_len > out_cap`, `-1` su errore/blocco SSRF. |
| `ws_http_fetch_ex` | `(method_ptr: i32, method_len: i32, url_ptr: i32, url_len: i32, hdr_ptr: i32, hdr_len: i32, body_ptr: i32, body_len: i32, out_ptr: i32, out_cap: i32) -> i32` | Come `ws_http_fetch`, con mappa JSON header HTTP personalizzati (`<=64KiB`) e supporto metodo `PROPFIND` per WebDAV. |
| `ws_mqtt_publish` | `(broker_ptr: i32, broker_len: i32, topic_ptr: i32, topic_len: i32, payload_ptr: i32, payload_len: i32) -> i32` | Pubblica un messaggio su broker MQTT tramite l'host sandboxed (`0` = OK, `-1` su errore/blocco SSRF). |
| `ws_ingest_media` | `(url_ptr: i32, url_len: i32, title_ptr: i32, title_len: i32) -> i32` | Richiede all'host l'ingest di un URL media nello storage CAS del workspace (`0` = OK, `-1` su errore/blocco SSRF). |

### Funzioni esportate dal Guest

| Simbolo | Firma | Descrizione |
| :--- | :--- | :--- |
| `memory` | `memory` | Memoria lineare WebAssembly. |
| `alloc` / `ws_malloc` | `(size: i32) -> i32` | Alloca `size` byte nella memoria lineare del guest (opzionale se solo `plugin_init`). |
| `dealloc` | `(ptr: i32) -> ()` | Rilascia un buffer allocato da `alloc`/`ws_malloc` dopo `plugin_on_event` (opzionale). |
| `plugin_init` | `() -> i32` | Entrypoint di inizializzazione chiamato al caricamento (`0` = OK). |
| `plugin_on_event` | `(name_ptr: i32, name_len: i32, payload_ptr: i32, payload_len: i32) -> i32` (o legacy `(ptr: i32, len: i32) -> i32`) | Handler per eventi JSON in ingresso (`0` = OK). |
