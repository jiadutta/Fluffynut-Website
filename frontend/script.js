// Set FLUFFYNUT_WORDPRESS_URL before this script if WordPress is hosted elsewhere.
const FLUFFYNUT_WORDPRESS_URL = (window.FLUFFYNUT_WORDPRESS_URL || "http://localhost/fluffynut").replace(/\/$/, "");
const FLUFFYNUT_API = `${FLUFFYNUT_WORDPRESS_URL}/wp-json`;

const hamburger = document.querySelector(".hamburger");
const navbarLinks = document.querySelector(".navbar-links");
if (hamburger && navbarLinks) hamburger.addEventListener("click", () => navbarLinks.classList.toggle("active"));

async function loadBlogs() {
  const container = document.getElementById("blog-container");
  if (!container) return;
  const section = document.getElementById("blog-posts");
  try {
    const response = await fetch(`${FLUFFYNUT_API}/wp/v2/blog?per_page=50&_embed`);
    if (!response.ok) throw new Error("WordPress could not load blogs");
    const blogs = await response.json();
    container.replaceChildren();
    if (!blogs.length) { container.textContent = "New stories coming soon."; if (section) section.style.display = "block"; return; }
    blogs.forEach((blog) => {
      const card = document.createElement("article");
      card.className = "blog-post";
      const imageUrl = blog._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
      if (imageUrl) {
        const image = document.createElement("img"); image.src = imageUrl;
        image.alt = blog._embedded["wp:featuredmedia"][0].alt_text || blog.title.rendered;
        image.className = "featured-image"; card.appendChild(image);
      }
      const title = document.createElement("h2"); title.textContent = blog.title.rendered; card.appendChild(title);
      const excerpt = document.createElement("div"); excerpt.innerHTML = blog.excerpt.rendered; card.appendChild(excerpt);
      const link = document.createElement("a"); link.href = `blogpost.html?id=${blog.id}`; link.className = "read-more"; link.textContent = "Read More"; card.appendChild(link);
      container.appendChild(card);
    });
    if (section) section.style.display = "block";
  } catch (error) { console.error(error); container.textContent = "Blogs are temporarily unavailable."; if (section) section.style.display = "block"; }
}

async function loadMarketplace() {
  const container = document.getElementById("marketplace-container");
  if (!container) return;
  try {
    const response = await fetch(`${FLUFFYNUT_API}/wp/v2/fluffy_market_item?per_page=50&_embed`);
    if (!response.ok) throw new Error("WordPress could not load marketplace items");
    const items = await response.json(); container.replaceChildren();
    if (!items.length) { const text = document.createElement("p"); text.className = "coming-soon"; text.textContent = "ITEMS COMING SOON!"; container.appendChild(text); return; }
    items.forEach((item) => {
      const card = document.createElement("article"); card.className = "item-card";
      const imageUrl = item._embedded?.["wp:featuredmedia"]?.[0]?.source_url;
      if (imageUrl) { const image = document.createElement("img"); image.src = imageUrl; image.alt = item._embedded["wp:featuredmedia"][0].alt_text || item.title.rendered; image.className = "featured-image"; card.appendChild(image); }
      const title = document.createElement("h2"); title.textContent = item.title.rendered; card.appendChild(title);
      const description = document.createElement("div"); description.innerHTML = item.content.rendered; card.appendChild(description);
      const price = item.meta?.fluffynut_price;
      if (price) { const priceNode = document.createElement("p"); priceNode.textContent = `₹${price}/-`; card.appendChild(priceNode); }
      const button = document.createElement("a"); button.href = "https://www.instagram.com/fluffynut.foundation/"; button.target = "_blank"; button.rel = "noopener noreferrer"; button.className = "order-button"; button.textContent = "Order Now"; card.appendChild(button);
      container.appendChild(card);
    });
  } catch (error) { console.error(error); container.textContent = "Marketplace items are temporarily unavailable."; }
}

loadBlogs();
loadMarketplace();
