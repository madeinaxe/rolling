async function loadPosts() {
  const main = document.querySelector('main');
  if (!main) return;

  const api = 'https://api.github.com/repos/madeinaxe/rolling/contents/content/posts?ref=main';

  try {
    const response = await fetch(api);
    if (!response.ok) throw new Error('記事一覧を取得できません');

    const files = await response.json();
    const markdownFiles = files.filter(file =>
      file.type === 'file' && file.name.endsWith('.md')
    );

    const posts = await Promise.all(markdownFiles.map(async file => {
      const res = await fetch(file.download_url);
      const source = await res.text();
      const match = source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/);

      if (!match) return null;

      const title = match[1].match(/^title:\s*["']?(.*?)["']?\s*$/m);
      const date = match[1].match(/^date:\s*["']?(.*?)["']?\s*$/m);

      return {
        title: title ? title[1] : file.name,
        date: date ? date[1] : '',
        body: match[2].trim()
      };
    }));

    posts.filter(Boolean)
      .sort((a, b) => b.date.localeCompare(a.date))
      .forEach(post => {
        const article = document.createElement('article');
        article.className = 'entry';

        const meta = document.createElement('div');
        meta.className = 'meta';
        meta.textContent = post.date;

        const heading = document.createElement('h2');
        heading.textContent = post.title;

        const body = document.createElement('div');
        body.className = 'thoughts';
        body.textContent = post.body;

        article.append(meta, heading, body);
        main.appendChild(article);
      });
  } catch (error) {
    console.error(error);
  }
}

loadPosts();
