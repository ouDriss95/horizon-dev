/**
 * Category Tabs Component
 * Handles tab switching, dynamic "SHOP ALL" link updates, and AJAX Add-To-Cart with cart drawer trigger.
 */
if (!customElements.get('category-tabs-carousel')) {
  customElements.define('category-tabs-carousel', class CategoryTabsCarousel extends HTMLElement {
    connectedCallback() {
      this.initTabs();
      this.initAddToCart();
    }

    initTabs() {
      const tabButtons = this.querySelectorAll('.category-tabs-carousel__tab-btn');
      const panels = this.querySelectorAll('.category-tabs-carousel__panel');
      const shopAllLink = this.querySelector('.category-tabs-carousel__shop-all');

      tabButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetBlockId = btn.getAttribute('data-tab-target');
          const collectionUrl = btn.getAttribute('data-collection-url');

          tabButtons.forEach((b) => {
            b.classList.remove('is-active');
            b.setAttribute('aria-selected', 'false');
          });

          panels.forEach((p) => p.classList.remove('is-active'));

          btn.classList.add('is-active');
          btn.setAttribute('aria-selected', 'true');

          const activePanel = this.querySelector(`#tab-panel-${targetBlockId}`);
          if (activePanel) {
            activePanel.classList.add('is-active');
          }

          // Dynamic update for "SHOP ALL" link
          if (shopAllLink && collectionUrl) {
            shopAllLink.setAttribute('href', collectionUrl);
            shopAllLink.classList.remove('is-hidden');
          }
        });
      });
    }

    initAddToCart() {
      this.addEventListener('submit', async (event) => {
        const form = event.target;
        if (!form || !form.classList.contains('cat-card__form')) return;

        event.preventDefault();

        const button = form.querySelector('.cat-card__button');
        if (!button || button.disabled) return;

        const originalText = button.textContent;
        button.disabled = true;
        button.textContent = 'ADDING...';

        try {
          const formData = new FormData(form);
          const rootUrl = window.Shopify?.routes?.root || '/';
          const addUrl = `${rootUrl.replace(/\/$/, '')}/cart/add.js`;

          const response = await fetch(addUrl, {
            method: 'POST',
            headers: {
              'Accept': 'application/json',
              'X-Requested-With': 'XMLHttpRequest'
            },
            body: formData
          });

          if (!response.ok) {
            throw new Error('Could not add item to cart');
          }

          button.textContent = 'ADDED!';

          // Trigger Horizon cart drawer & dispatch cart update event
          document.dispatchEvent(
            new CustomEvent('cart:lines-update', {
              bubbles: true,
              detail: { action: 'add' }
            })
          );

          // Open the cart drawer overlay
          if (window.Shopify?.actions?.openCart) {
            window.Shopify.actions.openCart();
          } else {
            const drawer = document.querySelector('theme-drawer#cart-drawer');
            if (drawer?.open) {
              drawer.open();
            } else if (drawer) {
              drawer.setAttribute('open', '');
            }
          }
        } catch (error) {
          console.error('AJAX Add to Cart error:', error);
          button.textContent = 'ERROR';
        } finally {
          setTimeout(() => {
            button.disabled = false;
            button.textContent = originalText;
          }, 1500);
        }
      });
    }
  });
}
