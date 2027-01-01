(() => {
  const dictionaries = {
    'zh-TW': { archive: '歌詞檔案', title: '閱讀歌詞', intro: '收錄創作者提交的原文歌詞，可按專輯瀏覽，也可直接開啟單曲。', other: '其他歌曲', shared: '作品歌詞', instrumental: '伴奏', pending: '歌詞尚未收錄', partial: '節錄', provisional: '暫以首句列名', music: '返回音樂目錄', notice: '僅供節錄，原始資料未提供經確認的完整歌詞。', related: '相關歌詞', release: '前往發行頁', song: '開啟歌詞頁' },
    ja: { archive: '歌詞アーカイブ', title: '歌詞を読む', intro: '作者提供の歌詞を原文で掲載しています。アルバム別または曲別に閲覧できます。', other: 'その他の曲', shared: '楽曲の歌詞', instrumental: 'インスト', pending: '歌詞未掲載', partial: '抜粋', provisional: '冒頭の一行で表示', music: '音楽一覧へ', notice: '抜粋のみ。確認済みの全文はありません。', related: '関連する歌詞', release: '作品ページを開く', song: '歌詞ページを開く' },
    ca: { archive: 'Arxiu de lletres', title: 'Llegeix les lletres', intro: 'Lletres facilitades per l’artista en la llengua original. Explora els àlbums o obre una cançó.', other: 'Altres cançons', shared: 'Lletra de la cançó', instrumental: 'Instrumental', pending: 'Lletra encara no disponible', partial: 'Fragment', provisional: 'Identificada pel primer vers', music: 'Torna a la música', notice: 'Només un fragment. El text complet no està verificat.', related: 'Lletres relacionades', release: 'Obre la pàgina del llançament', song: 'Obre la pàgina de la lletra' }
  };
  const apply = () => {
    const dict = dictionaries[document.documentElement.dataset.locale] ?? {};
    for (const node of document.querySelectorAll('[data-lyrics-label]')) {
      node.dataset.lyricsDefault ??= node.textContent.trim();
      node.textContent = dict[node.dataset.lyricsLabel] ?? node.dataset.lyricsDefault;
    }
  };
  document.addEventListener('DOMContentLoaded', () => {
    apply();
    document.querySelectorAll('[data-locale-select]').forEach((select) =>
      select.addEventListener('change', () => setTimeout(apply, 0)));
  });
})();
