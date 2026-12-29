/*
  Blog page: topic filters and pagination for the post cards.
  #page-3 opens a page, #topic-video opens a topic, and a link to a post
  (#its-id) opens the page that holds it. Without JavaScript every post shows.
*/
(function () {
  var PER_PAGE = 8;

  var grid = document.querySelector('.blog-grid[data-paginate]');
  if (!grid) return;
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.blog-card'));
  var filterBar = document.querySelector('.blog-filters');
  var nav = document.createElement('ul');
  nav.className = 'blog-pages';
  grid.parentNode.insertBefore(nav, grid.nextSibling);

  var topic = 'all';
  var page = 1;

  function visible() {
    return cards.filter(function (c) { return topic === 'all' || c.getAttribute('data-topic') === topic; });
  }

  function li(html) {
    var el = document.createElement('li');
    el.innerHTML = html;
    nav.appendChild(el);
  }

  // First, last and the neighbours of the current page; gaps become an ellipsis.
  function numbers(cur, total) {
    var out = [];
    for (var n = 1; n <= total; n++) {
      if (n === 1 || n === total || Math.abs(n - cur) <= 1) {
        if (out.length && n - out[out.length - 1] > 1) out.push(0);
        out.push(n);
      }
    }
    return out;
  }

  function render() {
    var list = visible();
    var pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    page = Math.min(Math.max(page, 1), pages);
    var shown = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
    cards.forEach(function (c) { c.style.display = shown.indexOf(c) >= 0 ? '' : 'none'; });

    if (filterBar) {
      Array.prototype.forEach.call(filterBar.querySelectorAll('button'), function (b) {
        b.classList.toggle('active', b.getAttribute('data-topic') === topic);
      });
    }

    nav.innerHTML = '';
    if (pages < 2) return;
    li(page > 1 ? '<a href="#page-' + (page - 1) + '">&lsaquo; Prev</a>' : '<span class="disabled">&lsaquo; Prev</span>');
    numbers(page, pages).forEach(function (n) {
      li(n ? '<a href="#page-' + n + '"' + (n === page ? ' class="active"' : '') + '>' + n + '</a>' : '<span class="gap">&hellip;</span>');
    });
    li(page < pages ? '<a href="#page-' + (page + 1) + '">Next &rsaquo;</a>' : '<span class="disabled">Next &rsaquo;</span>');
  }

  function scrollToTop() {
    var head = document.querySelector('.page-header') || grid;
    window.scrollTo({ top: head.getBoundingClientRect().top + window.pageYOffset - 70, behavior: 'smooth' });
  }

  function fromHash(scroll) {
    var id = decodeURIComponent(location.hash.slice(1));
    var m;
    if ((m = /^page-(\d+)$/.exec(id))) {
      page = +m[1];
      render();
      if (scroll) scrollToTop();
      return;
    }
    if ((m = /^topic-(.+)$/.exec(id))) {
      topic = m[1];
      page = 1;
      render();
      return;
    }
    var target = document.getElementById(id);
    var i = cards.indexOf(target);
    if (i >= 0) {
      if (topic !== 'all' && target.getAttribute('data-topic') !== topic) topic = 'all';
      page = Math.floor(visible().indexOf(target) / PER_PAGE) + 1;
      render();
      target.scrollIntoView({ behavior: scroll ? 'smooth' : 'auto' });
      return;
    }
    render();
  }

  if (filterBar) {
    filterBar.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      topic = b.getAttribute('data-topic');
      page = 1;
      history.replaceState(null, '', topic === 'all' ? location.pathname : '#topic-' + topic);
      render();
    });
  }

  window.addEventListener('hashchange', function () { fromHash(true); });
  fromHash(false);
})();
