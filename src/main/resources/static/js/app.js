/*
 * 공통 프런트엔드 초기화 스크립트.
 *
 * Flatpickr: data-flatpickr 속성이 붙은 input 을 자동으로 달력으로 바꾼다.
 *
 *   <input class="form-control" data-flatpickr>                       날짜 1개
 *   <input class="form-control" data-flatpickr="range">               기간
 *   <input class="form-control" data-flatpickr="time">                시간만
 *   <input class="form-control" data-flatpickr="datetime">            날짜 + 시간
 *
 * 추가 속성
 *   data-fp-min="today" | "2026-01-01"   선택 가능한 최소 날짜
 *   data-fp-max="2026-12-31"             선택 가능한 최대 날짜
 *   data-fp-options='{"minuteIncrement":30}'   JSON 으로 임의 옵션 덮어쓰기
 */
(function () {
    'use strict';

    function baseOptions(mode) {
        var common = {
            locale: 'ko',
            allowInput: true,
            disableMobile: true
        };

        switch (mode) {
            case 'range':
                return Object.assign({}, common, {
                    mode: 'range',
                    dateFormat: 'Y-m-d',
                    altInput: true,
                    altFormat: 'Y년 m월 d일'
                });
            case 'time':
                return Object.assign({}, common, {
                    enableTime: true,
                    noCalendar: true,
                    dateFormat: 'H:i',
                    time_24hr: true,
                    minuteIncrement: 30
                });
            case 'datetime':
                return Object.assign({}, common, {
                    enableTime: true,
                    dateFormat: 'Y-m-d H:i',
                    time_24hr: true,
                    minuteIncrement: 30,
                    altInput: true,
                    altFormat: 'Y년 m월 d일 (D) H:i'
                });
            default:
                return Object.assign({}, common, {
                    dateFormat: 'Y-m-d',
                    altInput: true,
                    altFormat: 'Y년 m월 d일 (D)'
                });
        }
    }

    function optionsFor(el) {
        var options = baseOptions(el.dataset.flatpickr || 'date');

        if (el.dataset.fpMin) {
            options.minDate = el.dataset.fpMin;
        }
        if (el.dataset.fpMax) {
            options.maxDate = el.dataset.fpMax;
        }
        if (el.dataset.fpOptions) {
            try {
                Object.assign(options, JSON.parse(el.dataset.fpOptions));
            } catch (e) {
                console.warn('data-fp-options 파싱 실패:', el, e);
            }
        }
        return options;
    }

    function initFlatpickr(root) {
        if (typeof window.flatpickr !== 'function') {
            console.warn('flatpickr 를 불러오지 못했습니다.');
            return;
        }
        root.querySelectorAll('[data-flatpickr]').forEach(function (el) {
            if (el._flatpickr) {
                return;
            }
            window.flatpickr(el, optionsFor(el));
        });
    }

    function initTooltips(root) {
        if (!window.bootstrap) {
            return;
        }
        root.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(function (el) {
            window.bootstrap.Tooltip.getOrCreateInstance(el);
        });
    }

    document.addEventListener('DOMContentLoaded', function () {
        initFlatpickr(document);
        initTooltips(document);
    });

    // 동적으로 추가한 영역을 다시 초기화할 때 사용한다.
    window.AppUI = {
        initFlatpickr: initFlatpickr,
        initTooltips: initTooltips
    };
})();
