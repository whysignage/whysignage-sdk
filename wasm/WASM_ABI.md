# WhySignage WebAssembly Plugin ABI (`v1`)

I plugin backend di WhySignage vengono eseguiti lato server in una sandbox **Wazero** (`whysignage-core/pkg/plugin`) senza accesso diretto a rete o filesystem dell'host.

## Modulo Host: `"whysignage"`

### Funzioni esportate dall'Host (importate dal Guest)

| Funzione | Firma | Descrizione |
| :--- | :--- | :--- |
| `ws_log` | `(level: i32, ptr: i32, len: i32) -> ()` | Scrive un log strutturato (`0=debug, 1=info, 2=warn, 3=error`). |
| `ws_kv_get` | `(key_ptr: i32, key_len: i32, out_ptr: i32, out_cap: i32) -> i32` | Legge una chiave dallo storage isolato `plugin_<id>_*`. Ritorna byte scritti o `-1` se assente. |
| `ws_kv_set` | `(key_ptr: i32, key_len: i32, val_ptr: i32, val_len: i32) -> i32` | Scrive una chiave nello storage isolato `plugin_<id>_*`. Ritorna `0` su successo. |
| `ws_emit_event` | `(name_ptr: i32, name_len: i32, payload_ptr: i32, payload_len: i32) -> i32` | Emette un evento verso il bus del server. Ritorna `0` su successo. |

### Funzioni esportate dal Guest

| Simbolo | Firma | Descrizione |
| :--- | :--- | :--- |
| `memory` | `memory` | Memoria lineare WebAssembly. |
| `alloc` | `(size: i32) -> i32` | Alloca `size` byte nella memoria lineare del guest (opzionale se solo `plugin_init`). |
| `plugin_init` | `() -> i32` | Entrypoint di inizializzazione chiamato al caricamento (`0` = OK). |
| `plugin_on_event` | `(ptr: i32, len: i32) -> i32` | Handler per eventi JSON in ingresso (`0` = OK). |
