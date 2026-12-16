/*

Vanilla JS slider

Usage example:
var slider = new Slider({
    selector: '.slider',
    slideSelector: '.slide',
    interval: 5000,
});

*/

window.Slider = function (options) {

    // Default settings
    this.option = {
        activeClass: 'active',
        buttonNextSelector: '.slider-next',
        buttonPreviousSelector: '.slider-prev',
        dotContainer: '.slider-dots',
        dotSelector: '.slider-dot',
        interval: 5000,
        keyboardEnabled: true,
        pauseOnHover: false,
        selector: '.slider',
        slideSelector: '.slide',
        touchkeys: false,
        touchsensitivity: 5,
        touchwipe: true,
    }

    // Merge defaults and options into settings to use
    this.option = Object.assign(this.option, options);

    // Set _this so we can access it from anywhere
    var _this = this;

    var currentSlider;
    var interval;
    var stopped = false;
    var slider = document.querySelector(_this.option.selector);
    if (!slider) {
        return false;
    }
    var slides = slider.querySelectorAll(_this.option.slideSelector);

    // Autoplay, stopped for good once the user navigates
    function startAutoplay() {
        clearInterval(interval);
        if (!stopped && slides.length && _this.option.interval > 0) {
            interval = setInterval(function () {
                _this.slideNext();
            }, _this.option.interval);
        }
    }
    function stopAutoplay() {
        stopped = true;
        clearInterval(interval);
    }

    // Add dots to dotContainer if present
    if (_this.option.dotContainer && slider.querySelector(_this.option.dotContainer)) {
        var dots = slider.querySelector(_this.option.dotContainer);
        for (var i = 1; i <= slides.length; i++) {
            var dot = document.createElement('SPAN');
            dot.setAttribute('data-slide', i);
            dot.setAttribute('aria-label', slides[i - 1].getAttribute('aria-label') ?? 'Slide ' + i);
            dot.setAttribute('aria-controls', slides[i - 1].getAttribute('id'));
            dot.addEventListener('click', function (e) {
                stopAutoplay();
                _this.slideGo(parseInt(this.getAttribute('data-slide')));
            });
            dot.classList.add(_this.option.dotSelector.substr(1));
            dot.appendChild(document.createTextNode(i));
            dots.appendChild(dot);
        }
    }
    var dots = slider.querySelectorAll(_this.option.dotSelector);

    this.slideGo = function (n) {
        if (currentSlider) {
            slides[currentSlider - 1].classList.remove(_this.option.activeClass);
            if (dots.length) {
                dots[currentSlider - 1].classList.remove(_this.option.activeClass);
                dots[currentSlider - 1].setAttribute('aria-selected', 'false');
            }
        }

        currentSlider = n;
        if (currentSlider > slides.length) {
            currentSlider = 1;
        }
        if (currentSlider < 1) {
            currentSlider = slides.length;
        }

        slides[currentSlider - 1].classList.add(_this.option.activeClass);
        if (dots.length) {
            dots[currentSlider - 1].classList.add(_this.option.activeClass);
            dots[currentSlider - 1].setAttribute('aria-selected', 'true');
        }
    }

    this.slidePrevious = function () {
        this.slideGo(currentSlider - 1);
    }
    this.slideNext = function () {
        this.slideGo(currentSlider + 1);
    }

    startAutoplay();
    if (_this.option.pauseOnHover) {
        slider.addEventListener('mouseenter', function () {
            clearInterval(interval);
        });
        slider.addEventListener('mouseleave', startAutoplay);
    }

    this.slideGo(1);
    if (_this.option.buttonPreviousSelector && slider.querySelector(_this.option.buttonPreviousSelector)) {
        slider.querySelector(_this.option.buttonPreviousSelector).setAttribute('aria-controls', slider.getAttribute('id'));
        slider.querySelector(_this.option.buttonPreviousSelector).addEventListener('click', function () {
            stopAutoplay();
            _this.slidePrevious();
        });
    }
    if (_this.option.buttonNextSelector && slider.querySelector(_this.option.buttonNextSelector)) {
        slider.querySelector(_this.option.buttonNextSelector).setAttribute('aria-controls', slider.getAttribute('id'));
        slider.querySelector(_this.option.buttonNextSelector).addEventListener('click', function () {
            stopAutoplay();
            _this.slideNext();
        });
    }
    if (_this.option.keyboardEnabled) {
        window.addEventListener('keydown', function (e) {
            var event = window.event ? window.event : e;
            if (event.keyCode == 37) {
                stopAutoplay();
                _this.slidePrevious();
            }
            if (event.keyCode == 39) {
                stopAutoplay();
                _this.slideNext();
            }
        })
    }

    if (_this.option.touchwipe && 'ontouchstart' in window) {
        // Activate touch gestures: swipe left for the next slide, right for the previous one
        var xDown = null;
        var yDown = null;
        slider.addEventListener('touchstart', function (evt) {
            xDown = evt.touches[0].clientX;
            yDown = evt.touches[0].clientY;
        }, false);
        slider.addEventListener('touchmove', function (evt) {
            if (xDown === null) {
                return;
            }
            var xDiff = xDown - evt.touches[0].clientX;
            var yDiff = yDown - evt.touches[0].clientY;
            if (Math.abs(xDiff) < _this.option.touchsensitivity || Math.abs(xDiff) < Math.abs(yDiff)) {
                return;
            }
            stopAutoplay();
            if (xDiff > 0) {
                _this.slideNext();
            } else {
                _this.slidePrevious();
            }
            xDown = null;
        }, false);

        // Hide arrow keys on touch devices
        if (!_this.option.touchkeys) {
            var button;
            if (button = slider.querySelector(_this.option.buttonPreviousSelector)) button.style.display = 'none';
            if (button = slider.querySelector(_this.option.buttonNextSelector)) button.style.display = 'none';
        }
    }
}
