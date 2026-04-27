$(document).ready(function() {
    $('.thumbnail').on('click', function() {
        $('.thumbnail').removeClass('active');
        $(this).addClass('active');
        $('#mainImage').attr('src', $(this).data('full-image'));
    });

    let scrollPosition = 0;
    const thumbnailItemHeight = $('.thumbnail').first().outerHeight(true);
    const thumbnailsContainer = $('.thumbnails');
    const visibleThumbnails = 3;

    window.scrollThumbnails = function(direction) {
        const gapBetweenThumbnails = 34;
        const totalThumbnails = $('.thumbnail').length;
        const isMobile = window.innerWidth <= 767;

        let itemSize;
        let transformProperty;

        if (isMobile) {
            itemSize = $('.thumbnail').first().outerWidth(true) + gapBetweenThumbnails;
            transformProperty = `translateX(-${scrollPosition}px)`;
        } else {
            itemSize = thumbnailItemHeight + gapBetweenThumbnails;
            transformProperty = `translateY(-${scrollPosition}px)`;
        }

        const maxScroll = (totalThumbnails - visibleThumbnails) * itemSize;

        scrollPosition += direction * itemSize;
        scrollPosition = Math.max(0, Math.min(scrollPosition, maxScroll));
        thumbnailsContainer.css('transform', transformProperty);
    };

    function startTimer(duration, displayHours, displayMinutes, displaySeconds) {
        let timer = duration, hours, minutes, seconds;
        const interval = setInterval(function() {
            hours = parseInt(timer / 3600, 10);
            minutes = parseInt((timer % 3600) / 60, 10);
            seconds = parseInt(timer % 60, 10);

            hours = hours < 10 ? "0" + hours : hours;
            minutes = minutes < 10 ? "0" + minutes : minutes;
            seconds = seconds < 10 ? "0" + seconds : seconds;

            displayHours.text(hours);
            displayMinutes.text(minutes);
            displaySeconds.text(seconds);

            if (--timer < 0) {
                clearInterval(interval);
            }
        }, 1000);
    }

    const initialTimeInSeconds = (26 * 3600) + (55 * 60) + 30;
    startTimer(initialTimeInSeconds, $('#timer-hours'), $('#timer-minutes'), $('#timer-seconds'));

    $('.category-btn').on('click', function() {
        $('.category-btn').removeClass('active');
        $(this).addClass('active');

        const selectedCategory = $(this).data('category');
        $('.fruits-item').each(function() {
            const itemCategories = $(this).data('category').split(' ');
            if (selectedCategory === 'all' || itemCategories.includes(selectedCategory)) {
                $(this).fadeIn(300);
            } else {
                $(this).fadeOut(300);
            }
        });
    });

    const orderPopup = $('#orderPopup');
    const closeOrderPopup = $('#closeOrderPopup');
    const submitOrderBtn = $('#submit-order');
    const orderItemInput = $('#order-item');
    const userNameInput = $('#user-name');
    const userPhoneInput = $('#user-phone');
    const thankYouMessage = $('.thank-you-message');
    const orderFormContainer = $('.order-form');

    const inputs = [
        { element: orderItemInput, errorMessage: 'Введите что вы хотите заказать', fieldName: 'product' },
        { element: userNameInput, errorMessage: 'Введите ваше имя', fieldName: 'name' },
        { element: userPhoneInput, errorMessage: 'Введите ваш телефон', fieldName: 'phone',
            validate: function(value) {
                const phonePattern = /^\+7 \(\d{3}\) \d{3}-\d{2}-\d{2}$/;
                return phonePattern.test(value.trim());
            }
        }
    ];

    userPhoneInput.inputmask({"mask": "+7 (999) 999-99-99"});

    $(document).on('click', '.order-product-button', function() {
        const productName = $(this).data('product-name');
        orderItemInput.val(productName || '');

        inputs.forEach(input => {
            input.element.removeClass('invalid');
            input.element.next('.error-input').hide();
        });

        orderFormContainer.show();
        thankYouMessage.hide();

        orderPopup.addClass('active');
        $('body').css('overflow', 'hidden');
    });

    closeOrderPopup.on('click', function() {
        closePopup();
    });

    orderPopup.on('click', function(e) {
        if ($(e.target).is(orderPopup)) {
            closePopup();
        }
    });

    function closePopup() {
        orderPopup.removeClass('active');
        $('body').css('overflow', 'auto');

        orderItemInput.val('');
        userNameInput.val('');
        userPhoneInput.val('');

        inputs.forEach(input => {
            input.element.removeClass('invalid');
            input.element.next('.error-input').hide();
        });
    }

    inputs.forEach(input => {
        input.element.on('input', function() {
            if ((input.validate && input.validate($(this).val())) || (!input.validate && $(this).val().trim())) {
                $(this).removeClass('invalid');
                $(this).next('.error-input').hide();
            }
        });
    });

    submitOrderBtn.on('click', function(e) {
        e.preventDefault();

        let isValid = true;

        inputs.forEach(input => {

            const fieldIsValid = (input.validate && input.validate(input.element.val())) || (!input.validate && input.element.val().trim());

            if (!fieldIsValid) {
                input.element.addClass('invalid');
                input.element.next('.error-input').text(input.errorMessage).show();
                isValid = false;
            } else {
                input.element.removeClass('invalid');
                input.element.next('.error-input').hide();
            }
        });

        if (isValid) {
            const formData = {
                product: orderItemInput.val().trim(),
                name: userNameInput.val().trim(),
                phone: userPhoneInput.val().trim()
            };

            submitOrderBtn.prop('disabled', true).text('Отправка...');

            $.ajax({
                url: 'https://testologia.ru/checkout',
                method: 'POST',
                dataType: 'json',
                data: formData,
                success: function(response) {
                    if (response.success === 1) {
                        orderFormContainer.hide();
                        thankYouMessage.show();

                    } else {
                        alert('Возникла ошибка при оформлении заказа, пожалуйста, попробуйте еще раз.');
                    }
                },
                error: function(jqXHR, textStatus, errorThrown) {
                    console.error("Ошибка AJAX запроса: ", textStatus, errorThrown);
                    alert('Произошла ошибка при соединении с сервером. Пожалуйста, проверьте ваше интернет-соединение.');
                },
                complete: function() {
                    submitOrderBtn.prop('disabled', false).text('Оформить заказ');
                }
            });
        }
    });
    $('.reviews-slider').slick({
        infinite: true,
        slidesToShow: 2,
        slidesToScroll: 1,
        arrows: true,
        dots: false,
        autoplay: false,
        autoplaySpeed: 3000,
        responsive: [
            {
                breakpoint: 1024,
                settings: {
                    slidesToShow: 2,
                    slidesToScroll: 1,
                    infinite: true,
                }
            },
            {
                breakpoint: 990,
                settings: {
                    slidesToShow: 1,
                    slidesToScroll: 1
                }
            },
            {
                breakpoint: 480,
                settings: {
                    slidesToShow: 1,
                    slidesToScroll: 1,
                    arrows: false
                }
            }
        ]
    });

    $( function() {
        $( "#accordion" ).accordion();
    } );

    new WOW({
        animateClass: 'animate__animated',
    }).init();

    $('.main-action').click(function() {
        $('.our-fruits-info')[0].scrollIntoView({behavior: 'smooth'});
    });

    $('.rights span').text((new Date()).getFullYear());

    $('#burger').on('click', function() {
        $('#menu').addClass('open');
    });

    $('#menu').on('click', '*', function() {
        $('#menu').removeClass('open');
    });
});