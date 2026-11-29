# Cassette Studio v0.2.1 / 2026-11-29

## 日本語 — v0.2.0からの修正

- 先頭に無音がある曲を通常再生すると、無音を再生した分だけ曲の末尾が早く切れる不具合を修正しました。音量調整ダイアログの「試聴」でも、解析済みの先頭無音を飛ばして正しい範囲を再生します。
- 「WAV出力・デッキ録音」でA面→B面→A面と素早く切り替えた際、遅れて届いたB面の音声がA面のキャッシュを上書きし、再生準備が終わらなくなる不具合を修正しました。別の面・カセット・生成条件に対する古い読み込み結果は、現在の録音用音声に反映しません。
- 上記の再現操作を回帰テストに追加しました。データ形式と画面構成の変更はありません。既存のライブラリとJ-CARDを引き続き使用できます。

## English — Fixes since v0.2.0

- Fixed normal playback including leading silence and consequently cutting off the end of a track. Normal playback and the loudness dialog's audition now skip the analyzed leading silence and use the intended playback range.
- Fixed recording preparation getting stuck after rapidly switching A → B → A in **WAV export / deck recording**. A late side-B response no longer overwrites the cached side-A audio. Responses for another side, cassette or render snapshot are not applied to the current recording audio.
- Added regression coverage for both cases. Data formats and screen layouts are unchanged; existing libraries and J-CARDs remain compatible.

## 配布環境 / Packages

Windows x64; Ubuntu 24.04 x64; traditional Linux x64 with separately installed tools; Flatpak; AppImage; macOS 15+ Apple Silicon and Intel; Arch Linux x86_64.

AppImage requires Ubuntu 24.04-compatible glibc 2.39+ systems. Flatpak uses GNOME 49. macOS packages are ad-hoc signed and are not Developer ID notarized. Screenshots continue to show the unchanged shared Rust UI. Physical cassette-deck recording is not covered by automated tests.
