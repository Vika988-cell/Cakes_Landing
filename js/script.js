document.addEventListener('DOMContentLoaded', () => {
	const burger = document.querySelector('.burger');
	const mobileMenu = document.getElementById('mobileMenu');
	const menuOverlay = document.getElementById('menuOverlay');
	const menuLinks = document.querySelectorAll('.mobile-menu__link');

	if (!burger || !mobileMenu || !menuOverlay) return;

	const toggleMenu = (isOpen) => {
		burger.classList.toggle('active', isOpen);
		mobileMenu.classList.toggle('active', isOpen);
		menuOverlay.classList.toggle('active', isOpen);
		document.body.classList.toggle('no-scroll', isOpen);
		burger.setAttribute('aria-expanded', String(isOpen));
		burger.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
	};

	burger.addEventListener('click', () => {
		const isCurrentlyOpen = mobileMenu.classList.contains('active');
		toggleMenu(!isCurrentlyOpen);
	});

	menuOverlay.addEventListener('click', () => toggleMenu(false));

	menuLinks.forEach((link) => {
		link.addEventListener('click', () => toggleMenu(false));
	});

	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && mobileMenu.classList.contains('active')) {
			toggleMenu(false);
		}
	});

// Автоматически закрываем мобильное меню, если экран расширили больше 768px
	window.addEventListener('resize', () => {
		if (window.innerWidth > 768 && mobileMenu.classList.contains('active')) {
			toggleMenu(false);
		}
	});

// --- Интерактивная корзина каталога ---
	const addButtons = document.querySelectorAll('.js-add-to-cart');
	const cartFab = document.getElementById('cartFab');
	const cartCount = document.getElementById('cartCount');
	const cartModal = document.getElementById('cartModal');
	const cartList = document.getElementById('cartList');
	const cartTotal = document.getElementById('cartTotal');
	const cartContent = document.getElementById('cartContent');
	const orderSuccess = document.getElementById('orderSuccess');
	const orderForm = document.getElementById('orderForm');
	const orderPhone = document.getElementById('orderPhone');
	const closeModalBtns = document.querySelectorAll('[data-close-modal]');

	let cart = JSON.parse(localStorage.getItem('sweetChestCart')) || [];

	const saveCart = () => {
		localStorage.setItem('sweetChestCart', JSON.stringify(cart));
	};

	const updateCartUI = () => {
		const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
		const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

		if (cartCount) cartCount.textContent = totalItems;
		if (cartFab) cartFab.classList.toggle('visible', totalItems > 0);
		if (cartTotal) cartTotal.textContent = `${totalPrice.toLocaleString('ru-RU')} ₽`;

		if (!cartList) return;

		if (cart.length === 0) {
			cartList.innerHTML = '<p class="cart-empty">Корзина пока пуста. Выберите вкусные капкейки в каталоге!</p>';
			return;
		}

		cartList.innerHTML = cart
			.map(
				(item) => `
				<div class="cart-item" data-id="${item.id}">
					<div class="cart-item__info">
						<img src="${item.img}" alt="${item.title}" class="cart-item__img">
						<div>
							<div class="cart-item__name">${item.title}</div>
							<div class="cart-item__price">${item.price} ₽/шт.</div>
						</div>
					</div>
					<div class="cart-item__controls">
						<button type="button" class="cart-item__qty-btn js-qty-minus" aria-label="Уменьшить">−</button>
						<span class="cart-item__qty">${item.qty}</span>
						<button type="button" class="cart-item__qty-btn js-qty-plus" aria-label="Увеличить">+</button>
					</div>
					</div>
			`
			)
			.join('');
	};

	addButtons.forEach((btn) => {
		btn.addEventListener('click', () => {
			const card = btn.closest('.product-card');
			if (!card) return;

			const id = card.dataset.id;
			const title = card.dataset.title;
			const price = Number(card.dataset.price);
			const img = card.dataset.img;

			const existing = cart.find((item) => item.id === id);
			if (existing) {
				existing.qty += 1;
			} else {
				cart.push({ id, title, price, img, qty: 1 });
			}

			saveCart();
			updateCartUI();

// Визуальный отклик на кнопке
			const originalText = btn.textContent;
			btn.textContent = '✓ В корзине';
			btn.classList.add('is-added');
			setTimeout(() => {
				btn.textContent = originalText;
				btn.classList.remove('is-added');
			}, 900);
		});
	});

	if (cartList) {
		cartList.addEventListener('click', (e) => {
			const target = e.target;
			const itemEl = target.closest('.cart-item');
			if (!itemEl) return;

			const id = itemEl.dataset.id;
			const itemIndex = cart.findIndex((item) => item.id === id);
			if (itemIndex === -1) return;

			if (target.classList.contains('js-qty-plus')) {
				cart[itemIndex].qty += 1;
			} else if (target.classList.contains('js-qty-minus')) {
				cart[itemIndex].qty -= 1;
				if (cart[itemIndex].qty <= 0) {
					cart.splice(itemIndex, 1);
				}
			}

			saveCart();
			updateCartUI();
		});
	}

	const openModal = () => {
		if (!cartModal) return;
		cartContent.hidden = false;
		orderSuccess.hidden = true;
		cartModal.classList.add('active');
		document.body.classList.add('no-scroll');
	};

	const closeModal = () => {
		if (!cartModal) return;
		cartModal.classList.remove('active');
		document.body.classList.remove('no-scroll');
	};

	if (cartFab) cartFab.addEventListener('click', openModal);
	closeModalBtns.forEach((btn) => btn.addEventListener('click', closeModal));

	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && cartModal && cartModal.classList.contains('active')) {
			closeModal();
		}
	});

// Маска телефона +7 (___) ___-__-__
	if (orderPhone) {
		orderPhone.addEventListener('input', (e) => {
			let digits = e.target.value.replace(/\D/g, '');
			if (digits.startsWith('7') || digits.startsWith('8')) digits = digits.slice(1);
			digits = digits.slice(0, 10);

			let formatted = '+7';
			if (digits.length > 0) formatted += ' (' + digits.slice(0, 3);
			if (digits.length >= 4) formatted += ') ' + digits.slice(3, 6);
			if (digits.length >= 7) formatted += '-' + digits.slice(6, 8);
			if (digits.length >= 9) formatted += '-' + digits.slice(8, 10);

			e.target.value = digits.length ? formatted : '';
		});
	}

	if (orderForm) {
		orderForm.addEventListener('submit', (e) => {
			e.preventDefault();
			if (cart.length === 0) return;

			cart = [];
			saveCart();
			updateCartUI();
			orderForm.reset();

			cartContent.hidden = true;
			orderSuccess.hidden = false;
		});
	}

	updateCartUI();

// --- Модальное окно загрузки фото/эскиза ---
	const openSketchBtn = document.getElementById('openSketchModal');
	const sketchModal = document.getElementById('sketchModal');
	const closeSketchBtns = document.querySelectorAll('[data-close-sketch]');
	const sketchContent = document.getElementById('sketchContent');
	const sketchSuccess = document.getElementById('sketchSuccess');
	const sketchForm = document.getElementById('sketchForm');
	const sketchPhone = document.getElementById('sketchPhone');
	const fileDrop = document.getElementById('fileDrop');
	const sketchInput = document.getElementById('sketchInput');
	const filePlaceholder = document.getElementById('filePlaceholder');
	const filePreview = document.getElementById('filePreview');
	const previewImg = document.getElementById('previewImg');
	const fileName = document.getElementById('fileName');

	const openSketchModal = () => {
		if (!sketchModal) return;
		sketchContent.hidden = false;
		sketchSuccess.hidden = true;
		sketchModal.classList.add('active');
		document.body.classList.add('no-scroll');
	};

	const closeSketchModal = () => {
		if (!sketchModal) return;
		sketchModal.classList.remove('active');
		document.body.classList.remove('no-scroll');
	};

	if (openSketchBtn) openSketchBtn.addEventListener('click', openSketchModal);
	closeSketchBtns.forEach((btn) => btn.addEventListener('click', closeSketchModal));

	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && sketchModal && sketchModal.classList.contains('active')) {
			closeSketchModal();
		}
	});

	const handleFileSelect = (file) => {
		if (!file || !file.type.startsWith('image/')) return;
		const reader = new FileReader();
		reader.onload = (e) => {
			previewImg.src = e.target.result;
			fileName.textContent = file.name;
			filePlaceholder.hidden = true;
			filePreview.hidden = false;
		};
		reader.readAsDataURL(file);
	};

	if (sketchInput) {
		sketchInput.addEventListener('change', () => {
			if (sketchInput.files && sketchInput.files[0]) {
				handleFileSelect(sketchInput.files[0]);
			}
		});
	}

	if (fileDrop) {
		['dragenter', 'dragover'].forEach((eventName) => {
			fileDrop.addEventListener(eventName, (e) => {
				e.preventDefault();
				fileDrop.classList.add('dragover');
			});
		});

		['dragleave', 'drop'].forEach((eventName) => {
			fileDrop.addEventListener(eventName, (e) => {
				e.preventDefault();
				fileDrop.classList.remove('dragover');
			});
		});

		fileDrop.addEventListener('drop', (e) => {
			const files = e.dataTransfer.files;
			if (files && files[0]) {
				handleFileSelect(files[0]);
			}
		});
	}

// Маска телефона для формы эскиза
	if (sketchPhone) {
		sketchPhone.addEventListener('input', (e) => {
			let digits = e.target.value.replace(/\D/g, '');
			if (digits.startsWith('7') || digits.startsWith('8')) digits = digits.slice(1);
			digits = digits.slice(0, 10);

			let formatted = '+7';
			if (digits.length > 0) formatted += ' (' + digits.slice(0, 3);
			if (digits.length >= 4) formatted += ') ' + digits.slice(3, 6);
			if (digits.length >= 7) formatted += '-' + digits.slice(6, 8);
			if (digits.length >= 9) formatted += '-' + digits.slice(8, 10);

			e.target.value = digits.length ? formatted : '';
		});
	}

	if (sketchForm) {
		sketchForm.addEventListener('submit', (e) => {
			e.preventDefault();
			sketchForm.reset();
			filePlaceholder.hidden = false;
			filePreview.hidden = true;
			previewImg.src = '';
			sketchContent.hidden = true;
			sketchSuccess.hidden = false;
		});
	}

// --- Модальное окно: Задать вопрос кондитеру ---
	const openQuestionBtn = document.getElementById('openQuestionModal');
	const questionModal = document.getElementById('questionModal');
	const closeQuestionBtns = document.querySelectorAll('[data-close-question]');
	const questionContent = document.getElementById('questionContent');
	const questionSuccess = document.getElementById('questionSuccess');
	const questionForm = document.getElementById('questionForm');
	const questionPhone = document.getElementById('questionPhone');

	const openQuestionModal = () => {
		if (!questionModal) return;
		questionContent.hidden = false;
		questionSuccess.hidden = true;
		questionModal.classList.add('active');
		document.body.classList.add('no-scroll');
	};

	const closeQuestionModal = () => {
		if (!questionModal) return;
		questionModal.classList.remove('active');
		document.body.classList.remove('no-scroll');
	};

	if (openQuestionBtn) openQuestionBtn.addEventListener('click', openQuestionModal);
	closeQuestionBtns.forEach((btn) => btn.addEventListener('click', closeQuestionModal));

	document.addEventListener('keydown', (e) => {
		if (e.key === 'Escape' && questionModal && questionModal.classList.contains('active')) {
			closeQuestionModal();
		}
	});

	if (questionPhone) {
		questionPhone.addEventListener('input', (e) => {
			let digits = e.target.value.replace(/\D/g, '');
			if (digits.startsWith('7') || digits.startsWith('8')) digits = digits.slice(1);
			digits = digits.slice(0, 10);

			let formatted = '+7';
			if (digits.length > 0) formatted += ' (' + digits.slice(0, 3);
			if (digits.length >= 4) formatted += ') ' + digits.slice(3, 6);
			if (digits.length >= 7) formatted += '-' + digits.slice(6, 8);
			if (digits.length >= 9) formatted += '-' + digits.slice(8, 10);

			e.target.value = digits.length ? formatted : '';
		});
	}

	if (questionForm) {
		questionForm.addEventListener('submit', (e) => {
			e.preventDefault();
			questionForm.reset();
			questionContent.hidden = true;
			questionSuccess.hidden = false;
		});
	}

// --- Бесконечный слайдер отзывов и раскрытие полного текста ---
	const reviewsTrack = document.getElementById('reviewsTrack');
	const prevReviewBtn = document.getElementById('reviewPrev');
	const nextReviewBtn = document.getElementById('reviewNext');

	if (reviewsTrack) {
		const originalSlides = Array.from(reviewsTrack.children);
		const totalOriginal = originalSlides.length;

		if (totalOriginal > 0) {
// Клонируем последний слайд в начало и первый в конец для бесконечной прокрутки
			const firstClone = originalSlides[0].cloneNode(true);
			const lastClone = originalSlides[totalOriginal - 1].cloneNode(true);
			firstClone.classList.remove('is-active');
			lastClone.classList.remove('is-active');

			reviewsTrack.insertBefore(lastClone, originalSlides[0]);
			reviewsTrack.appendChild(firstClone);

			const allSlides = Array.from(reviewsTrack.children);
			let currentIndex = 1; // Начинаем с первого реального слайда
			let isTransitioning = false;

			const setPosition = (animate = true) => {
				const gap = parseFloat(getComputedStyle(reviewsTrack).gap) || 70;
				const slideWidth = allSlides[0].getBoundingClientRect().width;
				const offset = currentIndex * (slideWidth + gap);

				reviewsTrack.style.transition = animate
					? 'transform 0.5s cubic-bezier(0.25, 0.8, 0.25, 1)'
					: 'none';
				reviewsTrack.style.transform = `translateX(-${offset}px)`;

				allSlides.forEach((slide, idx) => {
					slide.classList.toggle('is-active', idx === currentIndex);
				});
			};

			const moveSlide = (direction) => {
				if (isTransitioning) return;
				isTransitioning = true;
				currentIndex += direction;
				setPosition(true);
			};

			reviewsTrack.addEventListener('transitionend', () => {
				isTransitioning = false;

				// Если дошли до правого клона — мгновенно прыгаем на 1-й реальный слайд
				if (currentIndex === allSlides.length - 1) {
					currentIndex = 1;
					setPosition(false);
				}
// Если дошли до левого клона — мгновенно прыгаем на последний реальный слайд
				if (currentIndex === 0) {
					currentIndex = totalOriginal;
					setPosition(false);
				}
			});

			if (prevReviewBtn) {
				prevReviewBtn.addEventListener('click', () => moveSlide(-1));
			}

			if (nextReviewBtn) {
				nextReviewBtn.addEventListener('click', () => moveSlide(1));
			}

// Делегирование клика для кнопки «Читать отзыв полностью» (работает и на клонах)
			reviewsTrack.addEventListener('click', (e) => {
				const btn = e.target.closest('.js-review-toggle');
				if (!btn) return;

				const card = btn.closest('.review-card');
				const moreText = card ? card.querySelector('.review-card__more') : null;
				if (!moreText) return;

				const isHidden = moreText.hasAttribute('hidden');
				if (isHidden) {
					moreText.removeAttribute('hidden');
					btn.textContent = 'Свернуть отзыв';
				} else {
					moreText.setAttribute('hidden', '');
					btn.textContent = 'Читать отзыв полностью';
				}
			});

			window.addEventListener('resize', () => setPosition(false));
			setPosition(false);
		}
	}

// --- Лайтбокс галереи ---
	const galleryItems = document.querySelectorAll('.gallery__item');
	const lightbox = document.getElementById('galleryLightbox');
	const lightboxImg = document.getElementById('lightboxImg');
	const lightboxCounter = document.getElementById('lightboxCounter');
	const lightboxPrev = document.getElementById('lightboxPrev');
	const lightboxNext = document.getElementById('lightboxNext');
	const closeLightboxBtns = document.querySelectorAll('[data-close-lightbox]');

	if (lightbox && galleryItems.length > 0) {
		const images = Array.from(galleryItems).map((item) => {
			const img = item.querySelector('img');
			return {
				src: img.getAttribute('src'),
				alt: img.getAttribute('alt')
			};
		});

		let currentImgIndex = 0;

		const showLightboxImage = (index) => {
			currentImgIndex = (index + images.length) % images.length;
			lightboxImg.src = images[currentImgIndex].src;
			lightboxImg.alt = images[currentImgIndex].alt;
			lightboxCounter.textContent = `${currentImgIndex + 1} / ${images.length}`;
		};

		const openLightbox = (index) => {
			showLightboxImage(index);
			lightbox.classList.add('active');
			lightbox.setAttribute('aria-hidden', 'false');
			document.body.classList.add('no-scroll');
		};

		const closeLightbox = () => {
			if (document.activeElement instanceof HTMLElement) {
				document.activeElement.blur();
			}
			lightbox.classList.remove('active');
			lightbox.setAttribute('aria-hidden', 'true');
			document.body.classList.remove('no-scroll');
		};

		galleryItems.forEach((item, index) => {
			item.addEventListener('click', () => openLightbox(index));
		});

		if (lightboxPrev) {
			lightboxPrev.addEventListener('click', () => {
				showLightboxImage(currentImgIndex - 1);
			});
		}

		if (lightboxNext) {
			lightboxNext.addEventListener('click', () => {
				showLightboxImage(currentImgIndex + 1);
			});
		}

		closeLightboxBtns.forEach((btn) => {
			btn.addEventListener('click', closeLightbox);
		});

		document.addEventListener('keydown', (e) => {
			if (!lightbox.classList.contains('active')) return;
			if (e.key === 'Escape') closeLightbox();
			if (e.key === 'ArrowLeft') showLightboxImage(currentImgIndex - 1);
			if (e.key === 'ArrowRight') showLightboxImage(currentImgIndex + 1);
		});
	}

// --- Форма заказа в подвале и модалка правовой информации ---
	const ctaForm = document.getElementById('ctaForm');
	const ctaPhone = document.getElementById('ctaPhone');
	const ctaFormWrap = document.getElementById('ctaFormWrap');
	const ctaSuccess = document.getElementById('ctaSuccess');
	const ctaResetBtn = document.getElementById('ctaResetBtn');

	if (ctaPhone) {
		ctaPhone.addEventListener('input', (e) => {
			let digits = e.target.value.replace(/\D/g, '');
			if (digits.startsWith('7') || digits.startsWith('8')) digits = digits.slice(1);
			digits = digits.slice(0, 10);

			let formatted = '+7';
			if (digits.length > 0) formatted += ' (' + digits.slice(0, 3);
			if (digits.length >= 4) formatted += ') ' + digits.slice(3, 6);
			if (digits.length >= 7) formatted += '-' + digits.slice(6, 8);
			if (digits.length >= 9) formatted += '-' + digits.slice(8, 10);

			e.target.value = digits.length ? formatted : '';
		});
	}

	if (ctaForm && ctaFormWrap && ctaSuccess) {
		ctaForm.addEventListener('submit', (e) => {
			e.preventDefault();
			ctaForm.reset();
			ctaFormWrap.hidden = true;
			ctaSuccess.hidden = false;
		});
	}

	if (ctaResetBtn && ctaFormWrap && ctaSuccess) {
		ctaResetBtn.addEventListener('click', () => {
			ctaSuccess.hidden = true;
			ctaFormWrap.hidden = false;
		});
	}

	// Интерактив для ссылок в подвале
	const legalModal = document.getElementById('legalModal');
	const legalModalTitle = document.getElementById('legalModalTitle');
	const legalModalBody = document.getElementById('legalModalBody');
	const openLegalBtns = document.querySelectorAll('.js-open-legal');
	const closeLegalBtns = document.querySelectorAll('[data-close-legal]');

	const legalTexts = {
		policy: {
			title: 'Политика конфиденциальности',
			text: 'Мы бережно относимся к вашим персональным данным. Указанный номер телефона и имя используются исключительно для связи с вами, уточнения деталей заказа и организации доставки кондитерских изделий «Сладкий сундук».'
		},
		consent: {
			title: 'Согласие на обработку данных',
			text: 'Оставляя заявку на сайте, вы подтверждаете своё согласие на обработку контактных данных (имени и номера телефона) менеджером кондитерской «Сладкий сундук» для оформления и доставки вашего заказа.'
		},
		support: {
			title: 'Служба поддержки',
			text: 'Если у вас возникли вопросы по составу начинок, срокам изготовления или доставке, позвоните нам по номеру 8 (812) 844-95-49 ежедневно с 9:00 до 20:00 — мы с радостью поможем!'
		}
	};

	if (legalModal) {
		openLegalBtns.forEach((link) => {
			link.addEventListener('click', (e) => {
				e.preventDefault();
				const key = link.dataset.legal;
				const info = legalTexts[key] || legalTexts.policy;
				legalModalTitle.textContent = info.title;
				legalModalBody.textContent = info.text;
				legalModal.classList.add('active');
				legalModal.setAttribute('aria-hidden', 'false');
				document.body.classList.add('no-scroll');
			});
		});

		const closeLegal = () => {
			if (document.activeElement instanceof HTMLElement) {
				document.activeElement.blur();
			}
			legalModal.classList.remove('active');
			legalModal.setAttribute('aria-hidden', 'true');
			document.body.classList.remove('no-scroll');
		};

		closeLegalBtns.forEach((btn) => btn.addEventListener('click', closeLegal));

		document.addEventListener('keydown', (e) => {
			if (e.key === 'Escape' && legalModal.classList.contains('active')) {
				closeLegal();
			}
		});
	}

});
