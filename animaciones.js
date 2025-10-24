document.addEventListener('DOMContentLoaded', function() {

    const header = document.getElementById('mainHeader');
    
    window.addEventListener('scroll', function() {
        if (window.scrollY > 100) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });


    const animateOnScroll = function() {
        const elements = document.querySelectorAll('.animate-on-scroll');
        
        elements.forEach(element => {
            const elementPosition = element.getBoundingClientRect().top;
            const screenPosition = window.innerHeight / 1.3;
            
            if (elementPosition < screenPosition) {
                element.classList.add('animated');
            }
        });
    };


    window.addEventListener('load', animateOnScroll);
    window.addEventListener('scroll', animateOnScroll);


    const benefitIcons = document.querySelectorAll('.benefit-card i');
    
    benefitIcons.forEach(icon => {
        icon.addEventListener('mouseenter', function() {
            this.style.animation = 'bounce 1s';
        });
        
        icon.addEventListener('animationend', function() {
            this.style.animation = '';
        });
    });

    const formInputs = document.querySelectorAll('.form-group input, .form-group textarea');
    
    formInputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.classList.add('focused');
        });
        
        input.addEventListener('blur', function() {
            if (this.value === '') {
                this.parentElement.classList.remove('focused');
            }
        });
    });


    const faqItems = document.querySelectorAll('.faq-item');
    
    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        
        question.addEventListener('click', function() {

            faqItems.forEach(otherItem => {
                if (otherItem !== item && otherItem.classList.contains('active')) {
                    otherItem.classList.remove('active');
                }
            });
            

            item.classList.toggle('active');
        });
    });

    const heroTitle = document.querySelector('.hero h2');
    if (heroTitle) {
        const heroText = heroTitle.textContent;
        heroTitle.textContent = '';
        
        let i = 0;
        const typeWriter = function() {
            if (i < heroText.length) {
                heroTitle.textContent += heroText.charAt(i);
                i++;
                setTimeout(typeWriter, 50);
            }
        };
        
        setTimeout(typeWriter, 1000);
    }


    const projectNumbers = document.querySelectorAll('.map-info li');
    
    const animateCounter = function(element, finalValue, duration) {
        let start = 0;
        const increment = finalValue / (duration / 16); // 60fps
        const timer = setInterval(function() {
            start += increment;
            if (start >= finalValue) {
                element.textContent = finalValue;
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(start);
            }
        }, 16);
    };


    const mapSection = document.querySelector('.map-section');
    if (mapSection) {
        const observer = new IntersectionObserver(function(entries) {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    projectNumbers.forEach(li => {
                        const text = li.textContent;
                        const number = text.match(/\d+/);
                        if (number) {
                            const span = document.createElement('span');
                            li.textContent = text.replace(number, '');
                            li.appendChild(span);
                            animateCounter(span, parseInt(number[0]), 2000);
                        }
                    });
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        observer.observe(mapSection);
    }
});