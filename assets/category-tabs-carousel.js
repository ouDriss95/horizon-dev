/**
 * Category Tabs Component
 * Handles tab switching and dynamic "SHOP ALL" link target updates per active collection.
 */
if (!customElements.get('category-tabs-carousel')) {
  customElements.define('category-tabs-carousel', class CategoryTabsCarousel extends HTMLElement {
    connectedCallback() {
      this.initTabs();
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
  });
}
