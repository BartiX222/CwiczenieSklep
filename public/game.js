if (window.location.pathname === '/game') {
  setInterval(() => {
    if (!document.hidden) {
      window.location.reload();
    }
  }, 1000);
}
