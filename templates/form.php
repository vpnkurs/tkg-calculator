<?php if (!defined('ABSPATH')) exit; ?>
<div class="fc-wrap">
  <form id="fc-form" novalidate>
    <h3>Параметры заказа</h3>
    <div class="fc-hint">Аренда грузового автомобиля с почасовой оплатой по Москве и Московской области; за пределами области — междугородний тариф. Укажите адреса — расстояние посчитаем автоматически.</div>
    <div id="fc-vwrap" hidden><label for="fc-veh">Тип автомобиля</label><select id="fc-veh"></select></div>
    <label for="fc-from">Адрес погрузки</label>
    <div class="fc-ac"><input id="fc-from" type="text" autocomplete="off" placeholder="Город, улица, дом" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="fc-from-s"><ul class="fc-sug" id="fc-from-s" role="listbox" hidden></ul></div>
    <div id="fc-stops"></div>
    <div class="fc-actions"><button type="button" id="fc-add-load">+ Добавить погрузку</button>
    <button type="button" id="fc-add-unload">+ Добавить выгрузку</button></div>
    <label for="fc-to">Адрес выгрузки</label>
    <div class="fc-ac"><input id="fc-to" type="text" autocomplete="off" placeholder="Город, улица, дом" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="fc-to-s"><ul class="fc-sug" id="fc-to-s" role="listbox" hidden></ul></div>
    <div class="fc-hint" id="fc-route" role="status"></div>
    <label class="fc-chk"><input type="checkbox" id="fc-back"> <span>Обратный путь в точку погрузки</span></label>
    <div class="fc-row">
      <div><label for="fc-h">Время работы</label><select id="fc-h"></select></div>
      <div><label for="fc-km">Пробег за рейс, км</label><input id="fc-km" type="text" readonly value="0"></div>
    </div>
    <div class="fc-hint" id="fc-hmin"></div>
    <div class="fc-hint">Время — по тарифной сетке: 2, 4, 6 или 8 часов, далее доп. часы. Пробег рассчитывается автоматически по всем адресам в указанном порядке.</div>
    <label for="fc-pod">Подача за МКАД, км (считается автоматически по адресу погрузки)</label>
    <input id="fc-pod" type="number" min="0" step="1" value="0" inputmode="numeric">
    <label for="fc-tent">Растентовка</label>
    <select id="fc-tent"><option value="0">Не нужна</option><option value="1">Бок</option><option value="2">Верх</option></select>
    <div class="fc-row">
      <div><label for="fc-pts">Доп. точки заезда</label><input id="fc-pts" type="text" readonly value="0"></div>
      <div><label for="fc-load">Грузчики</label><select id="fc-load"><option value="0">Не нужны</option><option value="1">1 грузчик</option><option value="2">2 грузчика</option><option value="3">3 грузчика</option><option value="4">4 грузчика</option></select></div>
    </div>
    <label class="fc-chk"><input type="checkbox" id="fc-adr"> <span>Груз ДОПОГ (опасный)</span></label>
  </form>
  <div class="fc-res" aria-live="polite">
    <h3>Расчёт</h3>
    <div id="fc-out"></div>
    <p class="fc-hint">Расчёт предварительный. Точную стоимость подтвердит менеджер.</p>
    <a class="fc-btn" href="tel:+74956412122">Позвонить +7 (495) 641-21-22</a>
    <div class="fc-lead">
      <h3>Оставить заявку</h3>
      <label for="fc-name">Ваше имя</label><input id="fc-name" type="text" autocomplete="name">
      <label for="fc-tel">Телефон</label><input id="fc-tel" type="tel" autocomplete="tel" placeholder="+7">
      <input class="fc-hp" id="fc-web" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <label class="fc-chk"><input type="checkbox" id="fc-agree"> <span>Согласен на <a href="/soglasie-na-obrabotku-personalnyh-dannyh/" target="_blank">обработку персональных данных</a> и с <a href="/politika-konfidencialnosti/" target="_blank">политикой обработки ПД</a></span></label>
      <button type="button" id="fc-send" class="fc-btn">Отправить заявку</button>
      <p class="fc-hint" id="fc-st" role="status"></p>
    </div>
  </div>
</div>
