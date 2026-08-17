/**
 * Category Tabs Component
 * Handles tab switching, dynamic "SHOP ALL" link updates, AJAX Add-To-Cart, and header cart bubble count updates.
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

          // Collect section IDs that render cart components (e.g., cart-drawer-section)
          const sectionIds = new Set(['cart-drawer-section']);
          document.querySelectorAll('cart-items-component, [data-section-id]').forEach((item) => {
            if (item.dataset?.sectionId) {
              sectionIds.add(item.dataset.sectionId);
            }
          });
          formData.append('sections', Array.from(sectionIds).join(','));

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

          const data = await response.json();
          button.textContent = 'ADDED!';

          // Update DOM sections (Cart Drawer & Cart Components) from section rendering API response
          let sectionsHTML = data.sections;

          // Fallback fetch if section HTML was not included in response
          if (!sectionsHTML || !sectionsHTML['cart-drawer-section']) {
            try {
              const fetchSectionsUrl = `${rootUrl.replace(/\/$/, '')}/?sections=cart-drawer-section`;
              const sectionRes = await fetch(fetchSectionsUrl);
              if (sectionRes.ok) {
                sectionsHTML = await sectionRes.json();
              }
            } catch (e) {
              console.warn('Fallback section fetch error:', e);
            }
          }

          if (sectionsHTML) {
            this.updateCartSections(sectionsHTML);
          }

          // Fetch full cart object to get total item count for header cart icon update
          let totalCount = 0;
          try {
            const cartUrl = `${rootUrl.replace(/\/$/, '')}/cart.js`;
            const cartRes = await fetch(cartUrl);
            if (cartRes.ok) {
              const fullCart = await cartRes.json();
              totalCount = fullCart.item_count || 0;
            }
          } catch (e) {
            console.warn('Cart count fetch error:', e);
          }

          // Create event promise for Horizon's CartIcon component
          const eventPromise = Promise.resolve({
            cart: { totalQuantity: totalCount },
            detail: { itemCount: totalCount }
          });

          // Dispatch standard cart update event for Horizon theme listeners
          document.dispatchEvent(
            new CustomEvent('cart:lines-update', {
              bubbles: true,
              detail: { action: 'add', sections: sectionsHTML, cart: data, itemCount: totalCount },
              promise: eventPromise
            })
          );

          // Update header cart icon & bubble count directly in DOM
          this.updateHeaderCartIcon(totalCount);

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

    updateCartSections(sections) {
      if (!sections) return;

      Object.entries(sections).forEach(([sectionId, html]) => {
        if (!html) return;

        const target = document.getElementById(`shopify-section-${sectionId}`) ||
                       document.querySelector(`[data-section-id="${sectionId}"]`);

        if (target) {
          const parser = new DOMParser();
          const parsedDoc = parser.parseFromString(html, 'text/html');
          const newContent = parsedDoc.getElementById(`shopify-section-${sectionId}`) ||
                             parsedDoc.body.firstElementChild;

          if (newContent) {
            target.innerHTML = newContent.innerHTML;
          }
        }
      });
    }

    updateHeaderCartIcon(totalCount) {
      document.querySelectorAll('cart-icon').forEach((cartIconEl) => {
        const bubbleCount = cartIconEl.querySelector('[ref="cartBubbleCount"], .cart-bubble__text-count, [data-testid="cart-bubble"]');
        const bubble = cartIconEl.querySelector('[ref="cartBubble"], .cart-bubble');

        if (bubbleCount) {
          bubbleCount.textContent = totalCount > 0 ? (totalCount < 100 ? String(totalCount) : '') : '';
          bubbleCount.classList.toggle('hidden', totalCount === 0);
        }

        if (bubble) {
          bubble.classList.toggle('visually-hidden', totalCount === 0);
        }

        cartIconEl.classList.toggle('header-actions__cart-icon--has-cart', totalCount > 0);
      });
    }
  });
}
