// Toggle the dropdown menu on hamburger click
// Toggle the dropdown menu on hamburger click
const hamburger = document.querySelector(".hamburger");
const navbarLinks = document.querySelector(".navbar-links");

hamburger.addEventListener("click", () => {
    navbarLinks.classList.toggle("active");
});

// Unified Loader Management
function showLoader() {
    const loader = document.getElementById("loader");
    if (loader) loader.style.display = "block";
}

function hideLoader() {
    const loader = document.getElementById("loader");
    if (loader) loader.style.display = "none";
}

// Ensure loader hides on full load
window.addEventListener("load", hideLoader);

// Load full blog post
async function loadBlogPost() {
    showLoader(); // Show loader at the beginning
    const urlParams = new URLSearchParams(window.location.search);
    const blogId = urlParams.get("id");

    if (!blogId) return;

    try {
        const response = await fetch(`http://localhost/fluffynut/wp-json/wp/v2/blog/${blogId}`);
        const blog = await response.json();

        const blogPostContainer = document.getElementById("blog-post");
        blogPostContainer.innerHTML = ""; // Clear previous content

        // Blog Title
        const title = document.createElement("h1");
        title.textContent = blog.title.rendered;
        blogPostContainer.appendChild(title);

        // Blog Content
        const content = document.createElement("div");
        content.innerHTML = blog.content.rendered;
        blogPostContainer.appendChild(content);

        // Blog Image (if available)
        if (blog.featured_media) {
            try {
                const imageResponse = await fetch(`http://localhost/fluffynut/wp-json/wp/v2/media/${blog.featured_media}`);
                const imageData = await imageResponse.json();
                const image = document.createElement("img");
                image.src = imageData.source_url;
                image.alt = "Blog Image";
                image.classList.add("featured-image");
                blogPostContainer.insertBefore(image, blogPostContainer.firstChild);
            } catch (imageError) {
                console.error("Error fetching image:", imageError);
            }
        }

        hideLoader(); // Hide the loader after the blog post is fully loaded
        blogPostContainer.style.display = "block";
    } catch (error) {
        console.error("Error loading full blog post:", error);
        hideLoader(); // Hide the loader on error as well
        const blogPostContainer = document.getElementById("blog-post");
        blogPostContainer.innerHTML = "<p>Error loading the blog post. Please try again later.</p>";
        blogPostContainer.style.display = "block";
    }
}

// Call the function to load the full blog post when on the blogpost.html page
if (window.location.pathname.includes("blogpost.html")) {
    loadBlogPost();
}


// Blog CMS - Fetch and display blogs
async function fetchBlogs() {
    showLoader();
    try {
        const response = await fetch("http://localhost/fluffynut/wp-json/wp/v2/blog");
        const blogs = await response.json();
        const blogContainer = document.getElementById("blog-container");
        blogContainer.innerHTML = ""; // Clear previous content

        blogs.forEach(async blog => {
            const blogPost = document.createElement("div");
            blogPost.classList.add("blog-post");

            // Fetch Featured Image if available
            if (blog.featured_media) {
                try {
                    const imageResponse = await fetch(`http://localhost/fluffynut/wp-json/wp/v2/media/${blog.featured_media}`);
                    const imageData = await imageResponse.json();
                    const image = document.createElement("img");
                    image.src = imageData.source_url;
                    image.alt = "Blog Image";
                    image.classList.add("featured-image");
                    blogPost.appendChild(image);
                } catch (imageError) {
                    console.error("Error fetching image:", imageError);
                }
            }

            // Blog Title
            const title = document.createElement("h2");
            title.textContent = blog.title.rendered;
            blogPost.appendChild(title);

            // Blog Excerpt
            const excerpt = document.createElement("p");
            excerpt.innerHTML = blog.excerpt.rendered;
            blogPost.appendChild(excerpt);

            // Read More Button
            const readMore = document.createElement("a");
            readMore.href = `blogpost.html?id=${blog.id}`;
            readMore.classList.add("read-more");
            readMore.textContent = "Read More";
            blogPost.appendChild(readMore);

            // Append the blog post to the container
            blogContainer.appendChild(blogPost);
        });

        hideLoader(); // Hide loader once blogs are loaded
        document.getElementById("blog-posts").style.display = "block";
    } catch (error) {
        console.error("Error fetching blogs:", error);
        hideLoader(); // Hide loader even if there's an error
    }
}

// Call the function to load blogs when the page loads
fetchBlogs();


// Fetch and display marketplace items
// Fetch and display marketplace items
async function fetchMarketplaceItems() {
    try {
        const response = await fetch("http://localhost/fluffynut/wp-json/wp/v2/marketplace");
        const items = await response.json();
        const marketplaceContainer = document.getElementById("marketplace-container");
        marketplaceContainer.innerHTML = ""; // Clear previous content

        // Check if there are no items
        if (items.length === 0) {
            const message = document.createElement("p");
            message.textContent = "ITEMS COMING SOON!";
            message.classList.add("coming-soon");
            marketplaceContainer.appendChild(message);
            return;
        }

        items.forEach(async item => {
            const itemCard = document.createElement("div");
            itemCard.classList.add("item-card");

            // Featured Image
            if (item.featured_media) {
                try {
                    const imageResponse = await fetch(`http://localhost/fluffynut/wp-json/wp/v2/media/${item.featured_media}`);
                    const imageData = await imageResponse.json();
                    const image = document.createElement("img");
                    image.src = imageData.source_url;
                    image.alt = "Product Image";
                    image.classList.add("featured-image");
                    itemCard.appendChild(image);
                } catch (imageError) {
                    console.error("Error fetching image:", imageError);
                }
            }

            // Item Title
            const title = document.createElement("h2");
            title.textContent = item.title.rendered;
            itemCard.appendChild(title);

            // Item Description
            const description = document.createElement("p");
            description.innerHTML = item.acf.description || "No description available.";
            itemCard.appendChild(description);

            // Item Price
            const priceField = item.acf ? item.acf.price : "Not Available";
            const price = document.createElement("p");
            price.textContent = `Price: $${priceField}`;
            itemCard.appendChild(price);

            // Order Now Button (Redirect to Instagram)
            const orderButton = document.createElement("a");
            orderButton.href = "https://www.instagram.com/fluffynut.foundation/";
            orderButton.target = "_blank"; // Open in new tab
            orderButton.classList.add("order-button");
            orderButton.textContent = "Order Now";
            itemCard.appendChild(orderButton);

            // Append the item card to the container
            marketplaceContainer.appendChild(itemCard);
        });
    } catch (error) {
        console.error("Error fetching marketplace items:", error);
    }
}

// Call the function to load marketplace items when the page loads
fetchMarketplaceItems();

fetch("http://localhost:3000/api/marketplace")
    .then(response => response.json())
    .then(data => console.log("Marketplace Data:", data))
    .catch(error => console.error("Error:", error));


fetch("http://localhost:3000/api/blog")
    .then(response => response.json())
    .then(data => console.log("Blog Data:", data))
    .catch(error => console.error("Error:", error));










