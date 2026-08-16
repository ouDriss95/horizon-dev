/**
 * Category Tabs Carousel Component
 * Handles tab switching and carousel scrolling with floating counter widget.
 */
if (!customElements.get('category-tabs-carousel')) {
  customElements.define('category-tabs-carousel', class CategoryTabsCarousel extends HTMLElement {
    connectedCallback() {
      this.initTabs();
      this.initCarousels();
    }

    initTabs() {
      const tabButtons = this.querySelectorAll('.category-tabs-carousel__tab-btn');
      const panels = this.querySelectorAll('.category-tabs-carousel__panel');

      tabButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetBlockId = btn.getAttribute('data-tab-target');

          tabButtons.forEach((b) => b.classList.remove('is-active'));
          panels.forEach((p) => p.classList.remove('is-active'));

          btn.classList.add('is-active');

          const activePanel = this.querySelector(`#tab-panel-${targetBlockId}`);
          if (activePanel) {
            activePanel.classList.add('is-active');
            this.updateCarouselCounter(activePanel);
          }
        });
      });
    }

    initCarousels() {
      const panels = this.querySelectorAll('.category-tabs-carousel__panel');

      panels.forEach((panel) => {
        const grid = panel.querySelector('.category-tabs-carousel__grid');
        const prevBtn = panel.querySelector('.category-tabs-carousel__control-btn--prev');
        const nextBtn = panel.querySelector('.category-tabs-carousel__control-btn--next');

        if (!grid) return;

        const updateCounter = () => this.updateCarouselCounter(panel);

        if (prevBtn) {
          prevBtn.addEventListener('click', () => {
            const cardWidth = this.getCardWidth(grid);
            grid.scrollBy({ left: -cardWidth, behavior: 'smooth' });
          });
        }

        if (nextBtn) {
          nextBtn.addEventListener('click', () => {
            const cardWidth = this.getCardWidth(grid);
            grid.scrollBy({ left: cardWidth, behavior: 'smooth' });
          });
        }

        grid.addEventListener('scroll', () => {
          window.requestAnimationFrame(updateCounter);
        });

        // Initial count update
        updateCounter();
      });
    }

    getCardWidth(grid) {
      const firstCard = grid.querySelector('.cat-card');
      if (!firstCard) return grid.clientWidth / 4;
      const gap = parseInt(window.getComputedStyle(grid).gap) || 24;
      return firstCard.offsetWidth + gap;
    }

    updateCarouselCounter(panel) {
      const grid = panel.querySelector('.category-tabs-carousel__grid');
      const counter = panel.querySelector('.category-tabs-carousel__counter');
      const prevBtn = panel.querySelector('.category-tabs-carousel__control-btn--prev');
      const nextBtn = panel.querySelector('.category-tabs-carousel__control-btn--next');

      if (!grid || !counter) return;

      const cards = grid.querySelectorAll('.cat-card');
      const totalCards = cards.length;
      if (totalCards === 0) return;

      const cardWidth = this.getCardWidth(grid);
      const scrollLeft = Math.max(0, grid.scrollLeft);

      // Estimate current index (1-based index)
      const visibleIndex = Math.min(
        totalCards,
        Math.max(1, Math.round(scrollLeft / cardWidth) + 1)
      );

      counter.textContent = `${visibleIndex} / ${totalCards}`;

      if (prevBtn) {
        prevBtn.disabled = scrollLeft <= 5;
      }
      if (nextBtn) {
        const maxScroll = grid.scrollWidth - grid.clientWidth;
        nextBtn.disabled = scrollLeft >= maxScroll - 5;
      }
    }
  });
}
