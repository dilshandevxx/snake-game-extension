document.addEventListener('DOMContentLoaded', () => {
  const games = {
    'snake-btn': 'games/snake/index.html',
    'tictactoe-btn': 'games/tictactoe/index.html'
  };

  for (const [id, url] of Object.entries(games)) {
    const btn = document.getElementById(id);
    if (btn) {
      btn.addEventListener('click', () => {
        chrome.tabs.create({ url: url });
      });
    }
  }
});
