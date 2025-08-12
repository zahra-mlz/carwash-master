import type { Match } from "navigo";
import { DAYS } from "./constants";
import type { IBooking, TGetCarwashInfoByCarwashResponse, IGetSingleCarwashInfoResponse, IReserveInfo, TGetAllCarwash, TGetProvincesResponse, IService, ItimeSlot, IBookingGuest, IWallet, referral_code } from "./types";
import {getSearchParam, groupTimeslotsByDay, relativeDayAndTime, isCarwash, isCustomer,getPaymentMethodDisplay } from "./utils";
import { format } from "date-fns-jalali"
import { transactionTypeMap } from "./main";

interface IServiceSelected {
  id: string;
  name: string;
  price: number;
}

let selectedServices: IServiceSelected[] = [];

function updateSelectedServices() {
  selectedServices = [];
  document.querySelectorAll('input[type="checkbox"]:checked').forEach((checkbox) => {
    const cb = checkbox as HTMLInputElement; // اینجا می‌گیم checkbox از نوع HTMLInputElement هست
    const id = cb.dataset.id;
    const name = cb.dataset.name;
    const priceStr = cb.dataset.price;

    if (!id || !name || !priceStr) return;

    selectedServices.push({
      id: id,
      name: name,
      price: Number(priceStr),
    });
  });
}

function setupCheckboxListeners() {
  document.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
    const cb = checkbox as HTMLInputElement;
    cb.addEventListener('change', () => {
      updateSelectedServices();
      renderInvoice();
    });
  });
}

function renderInvoice() {
  const listElement = document.getElementById('selectedServicesList');
  const totalPriceElement = document.getElementById('totalPrice');

  if (!listElement || !totalPriceElement) return;

  listElement.innerHTML = selectedServices.map(service => `
    <li class="flex justify-between">
      <span>${service.name}</span>
      <span>${service.price} تومان</span>
    </li>
  `).join('');

  const total = selectedServices.reduce((acc, service) => acc + service.price, 0);
  totalPriceElement.textContent = total + " تومان";
}






export const header = (_match: Match | undefined, isLogin: boolean) => {
  const currentPath = window.location.pathname;

  return `
  <header class="bg-blue-600 text-white rounded-lg shadow-lg p-6 mb-8">
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-base md:text-2xl font-bold">
          سامانه نوبت دهی کارواش
        </h1>
        <p class="text-sm md:text-base mt-2">رزرو آسان و سریع خدمات کارواش</p>
      </div>
      <div class="md:flex md:space-x-4 md:space-x-reverse">

        ${!isLogin ? `
          <a href="/user/login" id="userPanelBtn"
            class="block px-2 md:px-4 py-2 rounded-lg font-medium text-center transition 
              ${currentPath.startsWith('/user') ? "bg-white text-blue-600" : "bg-blue-700 text-white hover:bg-blue-800"}">
            پنل کاربر
          </a>

          <a href="/carwash/login" id="carwashPanelBtn"
            class="flex mt-2 md:mt-0 px-2 md:px-4 py-2 whitespace-nowrap min-w-fit rounded-lg font-medium text-center transition 
              ${currentPath.startsWith('/carwash') ? "bg-white text-blue-600" : "bg-blue-700 text-white hover:bg-blue-800"}">
            پنل کارواش
          </a>
        ` : ''}

        ${isLogin && isCarwash() ? `
          <a href="/carwash/set-services?edit=true"
            class="text-sm md:text-base block px-2 md:px-4 py-2 rounded-lg font-medium text-center transition 
              ${currentPath.startsWith('/carwash/set-services') ? "bg-white text-blue-600" : "bg-blue-700 text-white hover:bg-blue-800"}">
            خدمات کارواش
          </a>

          <a href="/carwash/set-working-hours?edit=true"
            class="text-sm md:text-base flex mt-2 md:mt-0 px-2 md:px-4 py-2 whitespace-nowrap min-w-fit rounded-lg font-medium text-center transition 
              ${currentPath.startsWith('/carwash/set-working-hours') ? "bg-white text-blue-600" : "bg-blue-700 text-white hover:bg-blue-800"}">
            تنظیم ساعت کاری
          </a>
        ` : ''}

                ${isLogin && isCustomer() ? `
          <a href="/user/cart"
            class="text-sm md:text-base block px-2 md:px-4 py-2 rounded-lg font-medium text-center transition 
              ${currentPath.startsWith('/user/cart') ? "bg-white text-blue-600" : "bg-blue-700 text-white hover:bg-blue-800"}">
            کیف پول
          </a>
        ` : ''}


        ${isLogin ? `
          <button id="logoutBtn"
            class="w-full md:w-auto text-sm md:text-base flex mt-2 md:mt-0 px-4 py-2 rounded-lg font-medium text-center transition bg-red-500 text-white items-center justify-center gap-2 whitespace-nowrap min-w-fit">
            خروج
            <i class="fas fa-sign-out"></i>
          </button>
        ` : ''}

      </div>
    </div>
  </header>
  `;
}


export const userLoginPage = `
  <form id="user-login-form" class="step">
      <h2
          class="text-xl font-bold mb-6 text-gray-800 border-b pb-2"
      >
          ورود / ثبت نام
      </h2>
      <div class="max-w-md mx-auto">
          <div class="mb-4">
              <label
                  for="userPhone"
                  class="block text-gray-700 mb-2"
                  >شماره موبایل</label
              >
              <input
                  type="tel"
                  id="userPhone"
                  name="userPhone"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 mb-4"
                  placeholder="09xxxxxxxxx"
                  maxlength="11"
              />
              <label
                  for="referral_code"
                  class="block text-gray-700 mb-2"
                  >کد معرف</label
              >
              <input
                  type=text"
                  id="referral_code"
                  name="referral_code"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="در صورت داشتن کد معرف اینجا وارد کنید (اجباری نیست)"
                  maxlength="11"
              />
          </div>
          <button
              id="sendVerificationBtn"
              class="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
          >
              ارسال کد تایید
          </button>
      </div>
  </div>
`;

export const carwashLoginPage = `
  <form id="carwash-login-form" class="step">
      <h2
          class="text-xl font-bold mb-6 text-gray-800 border-b pb-2"
      >
          ورود کارواش
      </h2>
      <div class="max-w-md mx-auto">
          <div class="mb-4">
              <label
                  for="carwashPhone"
                  class="block text-gray-700 mb-2"
                  >شماره موبایل</label
              >
              <input
                  type="tel"
                  id="carwashPhone"
                  name="carwashPhone"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="09xxxxxxxxx"
              />
          </div>
          <button
              id="sendCarwashVerificationBtn"
              class="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
          >
              ارسال کد تایید
          </button>
      </div>
  </form>
`






export const userVerificationPage = `
  <div id="userStep2" class="step">
      <h2
          class="text-xl font-bold mb-6 text-gray-800 border-b pb-2"
      >
          تایید شماره موبایل
      </h2>
      <div class="max-w-md mx-auto">
          <p class="mb-4 text-gray-600">
              کد تایید به شماره
              <span id="displayPhone" class="font-bold"
                  ></span
              >
              ارسال شد
          </p>
          <div class="mb-4">
              <label class="block text-gray-700 mb-2"
                  >کد تایید</label
              >
              <div class="verification-code-container">
                  <input type="tel" maxlength="1" class="verification-code-input" data-index="0"/>
                  <input type="tel" maxlength="1" class="verification-code-input" data-index="1"/>
                  <input type="tel" maxlength="1" class="verification-code-input" data-index="2"/>
                  <input type="tel" maxlength="1" class="verification-code-input" data-index="3"/>
                  <input type="tel" maxlength="1" class="verification-code-input" data-index="4"/>
                  <input type="tel" maxlength="1" class="verification-code-input" data-index="5"/>
              </div>
              <input type="hidden" id="verificationCode" />
          </div>
          <button
              id="verifyCodeBtn"
              class="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
          >
              تایید و ادامه
          </button>
          <div class="mt-4 text-center">
              <a
                  id="resendCodeBtn"
                  href="/user/login"
                  class="text-blue-600 hover:text-blue-800"
              >
                  ارسال مجدد کد
              </a>
          </div>
      </div>
  </div>
`

export const carwashVerificationPage = `
  <div id="carwashStep2" class="step">
      <h2
          class="text-xl font-bold mb-6 text-gray-800 border-b pb-2"
      >
          تایید شماره موبایل
      </h2>
      <div class="max-w-md mx-auto">
          <p class="mb-4 text-gray-600">
              کد تایید به شماره
              <span id="displayCarwashPhone" class="font-bold"
                  >09123456789</span
              >
              ارسال شد
          </p>
          <div class="mb-4">
              <label
                  for="carwashVerificationCode"
                  class="block text-gray-700 mb-2"
                  >کد تایید</label
              >
              <input
                  type="text"
                  id="carwashVerificationCode"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hidden"
                  placeholder="کد ۵ رقمی"
              />
                            <div class="verification-code-container">
                  <input type="tel" maxlength="1" class="verification-code-input" data-index="0"/>
                  <input type="tel" maxlength="1" class="verification-code-input" data-index="1"/>
                  <input type="tel" maxlength="1" class="verification-code-input" data-index="2"/>
                  <input type="tel" maxlength="1" class="verification-code-input" data-index="3"/>
                  <input type="tel" maxlength="1" class="verification-code-input" data-index="4"/>
                  <input type="tel" maxlength="1" class="verification-code-input" data-index="5"/>
              </div>
          </div>
          <button
              id="verifyCarwashCodeBtn"
              class="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
          >
              تایید و ادامه
          </button>
          <div class="mt-4 text-center">
              <a
                  id="resendCarwashCodeBtn"
                  href="/carwash/login"
                  class="text-blue-600 hover:text-blue-800"
              >
                  ارسال مجدد کد
              </a>
          </div>
      </div>
  </div>
`

export const addCarUserPage = `
  <div id="userStep3" class="step">
    <h2 class="text-xl font-bold mb-6 text-gray-800 border-b pb-2">
      افزودن خودرو
    </h2>
    <div class="max-w-md mx-auto">
      <div class="mb-4">
        <label for="carType" class="block text-gray-700 mb-2"
          >نوع خودرو</label
        >
        <select
          id="carType"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">انتخاب کنید</option>
          <option value="sedan">سدان</option>
          <option value="suv">شاسی بلند</option>
          <option value="pickup">وانت</option>
          <option value="luxury">لوکس</option>
        </select>
      </div>
      <div class="mb-4">
        <label for="carModel" class="block text-gray-700 mb-2"
          >مدل خودرو</label
        >
        <input
          type="text"
          id="carModel"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="مثال: پژو ۲۰۶"
        />
      </div>
      <button
        id="addCarBtn"
        class="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
      >
        ذخیره و ادامه
      </button>
    </div>
  </div>
`




// new
export const registerProfilePage = () => `
  <div id="carwashStep4" class="step">
    <h2 class="text-xl font-bold mb-6 text-gray-800 border-b pb-2">
      ثبت اطلاعات فردی
    </h2>
    <div class="max-w-md mx-auto">
      <div class="mb-4">
        <label for="firstName" class="block text-gray-700 mb-2">نام</label>
        <input
          type="text"
          id="firstName"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="مثال: علی"
        />
      </div>
      <div class="mb-4">
        <label for="lastName" class="block text-gray-700 mb-2">نام خانوادگی</label>
        <input
          type="text"
          id="lastName"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="مثال: مجیدی"
        />
      </div>
      <div class="mb-4">
        <label for="phoneNumber" class="block text-gray-700 mb-2">شماره همراه</label>
        <input
          type="tel"
          id="phoneNumber"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="مثال: 09152658452"
        />
      </div>
      <div class="mb-4">
        <label for="nationalCode" class="block text-gray-700 mb-2">کد ملی</label>
        <input
          type="tel"
          id="nationalCode"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="مثال: 0712654854"
        />
      </div>
    </div>
    <div class="max-w-md mx-auto">
      <div class="mb-4">
        <label for="address" class="block text-gray-700 mb-2">آدرس</label>
        <textarea
          id="address"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          rows="3"
          placeholder="آدرس کامل"
        ></textarea>

        <!-- تصویر کارت ملی -->
        <div class="grid w-full max-w-lg items-center gap-1.5">
          <label for="nationalCardImage" class="text-sm text-gray-400 font-medium leading-none mt-3.5">
            تصویر کارت ملی
          </label>
          <input
            id="nationalCardImage"
            name="nationalCardImage"
            type="file"
            class="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm text-gray-400 
                    file:border-0 file:bg-transparent file:text-gray-600 file:text-sm file:font-medium"
          />
        </div>
      </div>
      <button
        id="onRegisterProfile"
        class="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
      >
        ثبت اطلاعات
      </button>
    </div>
  </div>
`;


export const index = `
    <section class="bg-gray-200">
        <div class="grid max-w-screen-xl px-4 pt-20 pb-8 mx-auto lg:gap-8 xl:gap-0 lg:py-16 lg:grid-cols-12 lg:pt-28">
            <div class="ml-auto place-self-center lg:col-span-7">
                <h1
                    class="max-w-2xl mb-4 text-4xl font-extrabold leading-none tracking-tight md:text-5xl xl:text-6xl text-blue-500">
                    ماشینو <br /><span class="text-3xl">پلتفرم نوبت دهی و درخواست کارواش</span>
                </h1>

                <p class="max-w-2xl mb-6 font-light text-black lg:mb-8 md:text-lg lg:text-xl">
                    <b>کارواش همیشه تو جیبته :</b> در هر زمان و هر مکانی که هستی میتونی
                    با توجه به شرایط دلخواهت کارواش مورد نطرت رو انتخاب کنی و یا حتی
                    درخواست کارواش سیار بدی
                </p>

                <div class="space-y-4 sm:flex sm:space-y-0 sm:space-x-4 sm:space-x-reverse text-base">
                    <a href="#conection"
                        class="inline-flex items-center justify-center px-6 py-4 mr-3 font-medium rounded-lg sm:w-auto focus:outline-none focus:z-10 focus:ring-4 focus:ring-gray-700 bg-blue-500 border-gray-600 text-white hover:bg-blue-700 hover:scale-105 transition duration-300">
                        ارتباط با ما
                    </a>

                    <a href="#apps"
                        class="inline-flex items-center justify-center px-6 py-4 mb-2 mr-3 font-medium rounded-lg sm:w-auto focus:outline-none focus:z-10 focus:ring-4 focus:ring-gray-700 bg-blue-500 border-gray-600 text-white hover:bg-blue-700 hover:scale-105 transition duration-300">
                        برنامه های ما
                    </a>
                </div>
            </div>

            <div class="hidden lg:flex lg:mt-0 lg:col-span-5">
                <img src="https://demo.themesberg.com/landwind/images/hero.png" alt="hero image" />
            </div>
        </div>
    </section>

    <!-- Main Content -->
    <main class="container mx-auto px-6 py-16">
        <!-- Our Story -->
        <section class="mb-20">
            <div class="flex flex-col md:flex-row items-center gap-12">
                <div class="md:w-1/2">
                    <h2 class="text-4xl font-bold text-dark mb-6 text-blue-500">
                        داستان ما
                    </h2>
                    <p class="text-gray-700 mb-4 text-xl">
                        ما به این باور اعتقاد داریم که خودرو هامون بیشترین زمان همسفری با
                        ما رو دارن!
                    </p>
                    <p class="text-gray-700 mb-4 text-xl">
                        از اونجایی که حفظ نظافت و تمیزی اونها باتوجه به شرایط و معضلات
                        جامعه امروزی تبدیل به امری زمانبر و طاقت فرسا شده ، لذا تصمیم
                        گرفتیم به شما کمک کنیم تا بتونیم با انتخاب بهترین و به صرفه ترین
                        کارواش محدودیت زمانی و مالی شما را به بهترین حالت برگردانیم.
                    </p>
                    <p class="text-gray-700 text-xl">
                        ما در تمام این مسیر همراهتون هستیم :
                    </p>
                    <p class="text-gray-700 text-xl">- شفافیت قیمت</p>
                    <p class="text-gray-700 text-xl">- اطلاع از کیفیت خدمات</p>
                    <p class="text-gray-700 text-xl">
                        - انتخاب بهترین کارواش با توجه به سوابق گذشته
                    </p>
                </div>
                <div class="md:w-1/2">
                    <img src="https://images.unsplash.com/photo-1629904853893-c2c8981a1dc5?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80"
                        alt="AI Neural Network Visualization" class="rounded-lg shadow-xl w-full h-auto" />
                </div>
            </div>
        </section>
    </main>

    <div class="bg-gray-200 p-4 w-full">
        <div class="max-w-7xl mx-auto px-6 md:px-12 xl:px-6" id="downloadApp">
            <div class="mx-auto mt-12 text-gray-100">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                    class="w-6 h-6 text-secondary">
                    <path fill-rule="evenodd"
                        d="M9 4.5a.75.75 0 01.721.544l.813 2.846a3.75 3.75 0 002.576 2.576l2.846.813a.75.75 0 010 1.442l-2.846.813a3.75 3.75 0 00-2.576 2.576l-.813 2.846a.75.75 0 01-1.442 0l-.813-2.846a3.75 3.75 0 00-2.576-2.576l-2.846-.813a.75.75 0 010-1.442l2.846-.813A3.75 3.75 0 007.466 7.89l.813-2.846A.75.75 0 019 4.5zM18 1.5a.75.75 0 01.728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 010 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 01-1.456 0l-.258-1.036a2.625 2.625 0 00-1.91-1.91l-1.036-.258a.75.75 0 010-1.456l1.036-.258a2.625 2.625 0 001.91-1.91l.258-1.036A.75.75 0 0118 1.5zM16.5 15a.75.75 0 01.712.513l.394 1.183c.15.447.5.799.948.948l1.183.395a.75.75 0 010 1.422l-1.183.395c-.447.15-.799.5-.948.948l-.395 1.183a.75.75 0 01-1.422 0l-.395-1.183a1.5 1.5 0 00-.948-.948l-1.183-.395a.75.75 0 010-1.422l1.183-.395c.447-.15.799-.5.948-.948l.395-1.183A.75.75 0 0116.5 15z"
                        clip-rule="evenodd"></path>
                </svg>
                <h2 class="my-8 text-2xl font-bold text-black md:text-4xl text-center" id="apps">
                    دانلود نسخه های نرم افزار
                </h2>
            </div>
            <div class="mt-16 grid overflow-hidden space-x-4 md:grid-cols-2 lg:grid-cols-4 gap-3">

                <a href="#">
                    <img  class="w-72 h-20" src="/img/direct-download-badge.png" alt="">
                </a>

                <a href="#">
                    <img  class="w-72 h-20" src="/img/myketmarket.png" alt="">
                </a>

                <a href="/user/login">
                    <img  class="w-72 h-20" src="/img/mashino.png" alt="">
                </a>

                <a href="#">
                    <img  class="w-72 h-20" src="/img/bazaar.png" alt="">
                </a>

            </div>
        </div>
    </div>

    <section class="relative bg-white py-16 px-8 overflow-hidden">
        <!-- SVG Pattern Background -->
        <div class="absolute inset-0 w-full h-full -z-10">
            <svg class="w-full h-full" viewBox="0 0 1440 800" xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="none">
                <defs>
                    <pattern id="dots" patternUnits="userSpaceOnUse" width="40" height="40"
                        patternTransform="rotate(45)">
                        <circle cx="10" cy="10" r="2" fill="#3B82F6" opacity="0.1" />
                    </pattern>
                </defs>
                <rect width="1440" height="800" fill="url(#dots)" />
            </svg>
        </div>

        <!-- Content Container -->
        <div class="max-w-7xl mx-auto relative z-20 grid lg:grid-cols-2 gap-12 items-center">
            <!-- Text Content -->
            <div
                class="p-8 bg-gradient-to-r from-sky-50 via-blue-50 bg to-cyan-50 bg-opacity-90 rounded-xl shadow-lg backdrop-blur-lg transform transition duration-300 ease-in-out">
                <h2 class="text-4xl font-extrabold text-gray-800 mb-4" id="conection">
                    ارتباط با ما
                </h2>
                <p class="text-gray-600 mb-6 text-lg">
                    از طریق پل های ارتباطی زیر با ما در ارتباط باشید...
                </p>
                <div class="space-y-6">
                    <!-- Card for each feature -->
                    <div
                        class="flex items-center space-x-4 p-4 bg-gray-100 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                        <div
                            class="p-3 bg-white rounded-full shadow-lg hover:scale-110 transform transition duration-300">
                            <!-- Icon: Users -->
                            <svg class="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M17 20v-2a4 4 0 00-4-4H9a4 4 0 00-4 4v2H17z" />
                                <circle cx="12" cy="8" r="4" />
                            </svg>
                        </div>
                        <div>
                            <h3 class="text-xl font-semibold text-gray-700">ایمیل</h3>
                            <p class="text-gray-500 text-sm">Mashinoo.service@gmail.com</p>
                        </div>
                    </div>

                    <div
                        class="flex items-center space-x-4 p-4 bg-gray-100 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                        <div
                            class="p-3 bg-white rounded-full shadow-lg hover:scale-110 transform transition duration-300">
                            <!-- Icon: Lightbulb -->
                            <svg class="w-6 h-6 text-yellow-500" fill="currentColor" viewBox="0 0 24 24">
                                <path
                                    d="M9 21h6v-1H9v1zm3-18a4 4 0 00-4 4c0 1.38.56 2.63 1.46 3.54A5.978 5.978 0 009 12h6a5.978 5.978 0 00-1.46-3.46A4 4 0 0015 7a4 4 0 00-4-4z" />
                            </svg>
                        </div>
                        <div>
                            <h3 class="text-xl font-semibold text-gray-700">شماره تماس</h3>
                            <p class="text-gray-500 text-sm">09032887493</p>
                        </div>
                    </div>

                    <div
                        class="flex items-center space-x-4 p-4 bg-gray-100 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                        <div
                            class="p-3 bg-white rounded-full shadow-lg hover:scale-110 transform transition duration-300">
                            <!-- Icon: User Group -->
                            <svg class="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                                <path
                                    d="M16 14c-1.33 0-2.53.53-3.41 1.39A4.993 4.993 0 0012 20c1.33 0 2.53-.53 3.41-1.39A4.993 4.993 0 0016 14zM8 14c-1.33 0-2.53.53-3.41 1.39A4.993 4.993 0 004 20c1.33 0 2.53-.53 3.41-1.39A4.993 4.993 0 008 14zM12 4c-2.21 0-4 1.79-4 4 0 1.66 1.34 3 3 3h2c1.66 0 3-1.34 3-3 0-2.21-1.79-4-4-4z" />
                            </svg>
                        </div>
                        <div>
                            <h3 class="text-xl font-semibold text-gray-700">آدرس</h3>
                            <p class="text-gray-500 text-sm">
                                خراسان رضوی مجتمع نوآوری و توسعه فناوری شهرستان تربت حیدریه
                            </p>
                        </div>
                    </div>

                    <div
                        class="flex items-center space-x-4 p-4 bg-gray-100 rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300">
                        <div
                            class="p-3 bg-white rounded-full shadow-lg hover:scale-110 transform transition duration-300">
                            <!-- Icon: User Group -->
                            <svg class="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                                <path
                                    d="M16 14c-1.33 0-2.53.53-3.41 1.39A4.993 4.993 0 0012 20c1.33 0 2.53-.53 3.41-1.39A4.993 4.993 0 0016 14zM8 14c-1.33 0-2.53.53-3.41 1.39A4.993 4.993 0 004 20c1.33 0 2.53-.53 3.41-1.39A4.993 4.993 0 008 14zM12 4c-2.21 0-4 1.79-4 4 0 1.66 1.34 3 3 3h2c1.66 0 3-1.34 3-3 0-2.21-1.79-4-4-4z" />
                            </svg>
                        </div>
                        <div>
                            <h3 class="text-xl font-semibold text-gray-700">وبلاگ</h3>
                            <p class="text-gray-500 text-sm">
                                اخبار
                                <u><a href="" class="text-blue-500">ورود</a></u>
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Image with Overlay & Hover Effect -->
            <div class="relative p-4 hidden lg:flex">
                <div
                    class="absolute inset-0 bg-sky-100 rounded-xl shadow-lg transform hover:scale-105 transition-transform duration-300">
                </div>
                <img src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                    alt="About Us"
                    class="relative rounded-xl shadow-xl object-cover w-full h-full hover:opacity-90 transition-opacity duration-300" />
            </div>
        </div>
    </section>

    <footer class="w-full py-14">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div class="max-w-3xl mx-auto">
                <a href="https://pagedone.io/"
                    class="flex justify-center duration-500 py-16 mb-10 border-b border-gray-200">
                    <svg class="w-40 h-8" viewBox="0 0 164 33" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                            d="M47 24.7231V7H54.4171C54.5916 7 54.816 7.00821 55.0903 7.02462C55.3645 7.03282 55.618 7.05744 55.8507 7.09846C56.8895 7.25436 57.7455 7.59487 58.4186 8.12C59.1001 8.64513 59.6029 9.30974 59.927 10.1138C60.2594 10.9097 60.4256 11.7959 60.4256 12.7723C60.4256 13.7405 60.2594 14.6267 59.927 15.4308C59.5945 16.2267 59.0876 16.8872 58.4061 17.4123C57.733 17.9374 56.8812 18.2779 55.8507 18.4338C55.618 18.4667 55.3604 18.4913 55.0778 18.5077C54.8035 18.5241 54.5833 18.5323 54.4171 18.5323H50.0042V24.7231H47ZM50.0042 15.7631H54.2925C54.4587 15.7631 54.6457 15.7549 54.8534 15.7385C55.0612 15.7221 55.2523 15.6892 55.4268 15.64C55.9255 15.5169 56.3161 15.2995 56.5986 14.9877C56.8895 14.6759 57.0931 14.3231 57.2094 13.9292C57.3341 13.5354 57.3964 13.1497 57.3964 12.7723C57.3964 12.3949 57.3341 12.0092 57.2094 11.6154C57.0931 11.2133 56.8895 10.8564 56.5986 10.5446C56.3161 10.2328 55.9255 10.0154 55.4268 9.89231C55.2523 9.84308 55.0612 9.81436 54.8534 9.80615C54.6457 9.78974 54.4587 9.78154 54.2925 9.78154H50.0042V15.7631Z"
                            fill="#111827"></path>
                        <path
                            d="M66.0975 25.0923C65.1252 25.0923 64.3024 24.9118 63.6293 24.5508C62.9561 24.1815 62.445 23.6933 62.096 23.0862C61.7553 22.479 61.5849 21.8103 61.5849 21.08C61.5849 20.44 61.6929 19.8656 61.909 19.3569C62.1251 18.84 62.4575 18.3969 62.9063 18.0277C63.355 17.6503 63.9368 17.3426 64.6515 17.1046C65.1917 16.9323 65.8233 16.7764 66.5463 16.6369C67.2776 16.4974 68.0671 16.3703 68.9148 16.2554C69.7707 16.1323 70.6641 16.001 71.5949 15.8615L70.5228 16.4646C70.5311 15.5456 70.3234 14.8687 69.8995 14.4338C69.4757 13.999 68.761 13.7815 67.7554 13.7815C67.1488 13.7815 66.5629 13.921 65.9978 14.2C65.4327 14.479 65.0379 14.959 64.8135 15.64L62.0711 14.7908C62.4035 13.6667 63.0351 12.7641 63.9659 12.0831C64.9049 11.4021 66.1681 11.0615 67.7554 11.0615C68.9522 11.0615 70.0034 11.2544 70.9093 11.64C71.8234 12.0256 72.5007 12.6574 72.9412 13.5354C73.1822 14.0031 73.3276 14.4831 73.3775 14.9754C73.4274 15.4595 73.4523 15.9887 73.4523 16.5631V24.7231H70.822V21.8431L71.2583 22.3108C70.6517 23.2708 69.9411 23.9764 69.1267 24.4277C68.3206 24.8708 67.3108 25.0923 66.0975 25.0923ZM66.6959 22.7292C67.3773 22.7292 67.9591 22.6103 68.4411 22.3723C68.9231 22.1344 69.3054 21.8431 69.5879 21.4985C69.8788 21.1538 70.0741 20.8297 70.1738 20.5262C70.3317 20.1487 70.419 19.7179 70.4356 19.2338C70.4605 18.7415 70.473 18.3436 70.473 18.04L71.3954 18.3108C70.4896 18.4503 69.7126 18.5733 69.0643 18.68C68.4161 18.7867 67.8593 18.8892 67.3939 18.9877C66.9286 19.0779 66.5172 19.1805 66.1598 19.2954C65.8108 19.4185 65.5158 19.5621 65.2748 19.7262C65.0338 19.8903 64.8468 20.079 64.7138 20.2923C64.5891 20.5056 64.5268 20.7559 64.5268 21.0431C64.5268 21.3713 64.6099 21.6626 64.7761 21.9169C64.9423 22.1631 65.1833 22.36 65.4991 22.5077C65.8233 22.6554 66.2222 22.7292 66.6959 22.7292Z"
                            fill="#111827"></path>
                        <path
                            d="M82.1078 31C81.3598 31 80.641 30.8851 79.9512 30.6554C79.2698 30.4256 78.6548 30.0933 78.1063 29.6585C77.5578 29.2318 77.109 28.7149 76.76 28.1077L79.5274 26.7538C79.785 27.2379 80.1465 27.5949 80.6119 27.8246C81.0856 28.0626 81.5884 28.1815 82.1203 28.1815C82.7435 28.1815 83.3003 28.0708 83.7907 27.8492C84.281 27.6359 84.6591 27.3159 84.925 26.8892C85.1993 26.4708 85.3281 25.9456 85.3115 25.3138V21.5354H85.6855V11.4308H88.3157V25.3631C88.3157 25.6995 88.2991 26.0195 88.2659 26.3231C88.2409 26.6349 88.1952 26.9385 88.1287 27.2338C87.9293 28.0954 87.547 28.801 86.9819 29.3508C86.4168 29.9087 85.7145 30.3231 84.8752 30.5938C84.0441 30.8646 83.1217 31 82.1078 31ZM81.846 25.0923C80.6077 25.0923 79.5274 24.7846 78.6049 24.1692C77.6825 23.5538 76.9678 22.7169 76.4608 21.6585C75.9539 20.6 75.7004 19.4062 75.7004 18.0769C75.7004 16.7313 75.9539 15.5333 76.4608 14.4831C76.9761 13.4246 77.7032 12.5918 78.6423 11.9846C79.5814 11.3692 80.6867 11.0615 81.9582 11.0615C83.238 11.0615 84.3101 11.3692 85.1744 11.9846C86.047 12.5918 86.7076 13.4246 87.1564 14.4831C87.6052 15.5415 87.8296 16.7395 87.8296 18.0769C87.8296 19.3979 87.6052 20.5918 87.1564 21.6585C86.7076 22.7169 86.0387 23.5538 85.1494 24.1692C84.2602 24.7846 83.1591 25.0923 81.846 25.0923ZM82.3072 22.4338C83.1134 22.4338 83.7616 22.2533 84.2519 21.8923C84.7505 21.5231 85.112 21.0103 85.3364 20.3538C85.5691 19.6974 85.6855 18.9385 85.6855 18.0769C85.6855 17.2072 85.5691 16.4482 85.3364 15.8C85.112 15.1436 84.7588 14.6349 84.2768 14.2738C83.7948 13.9046 83.1715 13.72 82.407 13.72C81.6008 13.72 80.936 13.9169 80.4124 14.3108C79.8889 14.6964 79.5024 15.2215 79.2531 15.8862C79.0038 16.5426 78.8792 17.2728 78.8792 18.0769C78.8792 18.8892 78.9997 19.6277 79.2407 20.2923C79.49 20.9487 79.8681 21.4697 80.375 21.8554C80.882 22.241 81.5261 22.4338 82.3072 22.4338Z"
                            fill="#111827"></path>
                        <path
                            d="M97.6827 25.0923C96.3198 25.0923 95.1231 24.801 94.0926 24.2185C93.0621 23.6359 92.256 22.8277 91.6743 21.7938C91.1008 20.76 90.8141 19.5703 90.8141 18.2246C90.8141 16.7723 91.0967 15.5128 91.6618 14.4462C92.2269 13.3713 93.0122 12.5385 94.0178 11.9477C95.0234 11.3569 96.1869 11.0615 97.5082 11.0615C98.9044 11.0615 100.089 11.3856 101.061 12.0338C102.042 12.6738 102.769 13.5805 103.242 14.7538C103.716 15.9272 103.895 17.3097 103.778 18.9015H100.799V17.8185C100.791 16.3744 100.533 15.32 100.026 14.6554C99.5194 13.9908 98.7216 13.6585 97.6329 13.6585C96.4029 13.6585 95.4888 14.0359 94.8904 14.7908C94.2921 15.5374 93.9929 16.6328 93.9929 18.0769C93.9929 19.4226 94.2921 20.4646 94.8904 21.2031C95.4888 21.9415 96.3614 22.3108 97.5082 22.3108C98.2479 22.3108 98.8836 22.1508 99.4155 21.8308C99.9557 21.5026 100.371 21.0308 100.662 20.4154L103.629 21.3015C103.114 22.4995 102.316 23.4308 101.235 24.0954C100.163 24.76 98.9792 25.0923 97.6827 25.0923ZM93.0455 18.9015V16.6615H102.308V18.9015H93.0455Z"
                            fill="#111827"></path>
                        <path
                            d="M111.708 25.0923C110.47 25.0923 109.39 24.7846 108.467 24.1692C107.545 23.5538 106.83 22.7169 106.323 21.6585C105.816 20.6 105.563 19.4062 105.563 18.0769C105.563 16.7313 105.816 15.5333 106.323 14.4831C106.838 13.4246 107.565 12.5918 108.505 11.9846C109.444 11.3692 110.549 11.0615 111.82 11.0615C113.1 11.0615 114.172 11.3692 115.037 11.9846C115.909 12.5918 116.57 13.4246 117.019 14.4831C117.467 15.5415 117.692 16.7395 117.692 18.0769C117.692 19.3979 117.467 20.5918 117.019 21.6585C116.57 22.7169 115.901 23.5538 115.012 24.1692C114.122 24.7846 113.021 25.0923 111.708 25.0923ZM112.169 22.4338C112.976 22.4338 113.624 22.2533 114.114 21.8923C114.613 21.5231 114.974 21.0103 115.199 20.3538C115.431 19.6974 115.548 18.9385 115.548 18.0769C115.548 17.2072 115.431 16.4482 115.199 15.8C114.974 15.1436 114.621 14.6349 114.139 14.2738C113.657 13.9046 113.034 13.72 112.269 13.72C111.463 13.72 110.798 13.9169 110.275 14.3108C109.751 14.6964 109.365 15.2215 109.115 15.8862C108.866 16.5426 108.741 17.2728 108.741 18.0769C108.741 18.8892 108.862 19.6277 109.103 20.2923C109.352 20.9487 109.73 21.4697 110.237 21.8554C110.744 22.241 111.388 22.4338 112.169 22.4338ZM115.548 24.7231V15.3938H115.174V7H118.203V24.7231H115.548Z"
                            fill="#111827"></path>
                        <path
                            d="M127.395 25.0923C126.049 25.0923 124.873 24.7928 123.867 24.1938C122.861 23.5949 122.08 22.7703 121.523 21.72C120.975 20.6615 120.701 19.4472 120.701 18.0769C120.701 16.6821 120.983 15.4595 121.548 14.4092C122.113 13.359 122.899 12.5385 123.904 11.9477C124.91 11.3569 126.073 11.0615 127.395 11.0615C128.749 11.0615 129.93 11.361 130.935 11.96C131.941 12.559 132.722 13.3877 133.279 14.4462C133.835 15.4964 134.114 16.7067 134.114 18.0769C134.114 19.4554 133.831 20.6738 133.266 21.7323C132.709 22.7826 131.928 23.6072 130.923 24.2062C129.917 24.7969 128.741 25.0923 127.395 25.0923ZM127.395 22.3108C128.592 22.3108 129.481 21.9169 130.062 21.1292C130.644 20.3415 130.935 19.3241 130.935 18.0769C130.935 16.7887 130.64 15.7631 130.05 15C129.46 14.2287 128.575 13.8431 127.395 13.8431C126.589 13.8431 125.924 14.0236 125.4 14.3846C124.885 14.7374 124.503 15.2338 124.253 15.8738C124.004 16.5056 123.879 17.24 123.879 18.0769C123.879 19.3651 124.174 20.3949 124.765 21.1662C125.363 21.9292 126.24 22.3108 127.395 22.3108Z"
                            fill="#111827"></path>
                        <path
                            d="M145.923 24.7231V18.3231C145.923 17.9046 145.894 17.441 145.836 16.9323C145.778 16.4236 145.64 15.9354 145.424 15.4677C145.217 14.9918 144.901 14.6021 144.477 14.2985C144.061 13.9949 143.496 13.8431 142.782 13.8431C142.399 13.8431 142.021 13.9046 141.647 14.0277C141.273 14.1508 140.933 14.3641 140.625 14.6677C140.326 14.9631 140.085 15.3733 139.902 15.8985C139.719 16.4154 139.628 17.08 139.628 17.8923L137.845 17.1415C137.845 16.0092 138.065 14.9836 138.506 14.0646C138.955 13.1456 139.611 12.4154 140.475 11.8738C141.34 11.3241 142.403 11.0492 143.667 11.0492C144.664 11.0492 145.487 11.2133 146.135 11.5415C146.783 11.8697 147.298 12.2882 147.681 12.7969C148.063 13.3056 148.345 13.8472 148.528 14.4215C148.711 14.9959 148.827 15.5415 148.877 16.0585C148.936 16.5672 148.965 16.9815 148.965 17.3015V24.7231H145.923ZM136.586 24.7231V11.4308H139.266V15.5538H139.628V24.7231H136.586Z"
                            fill="#111827"></path>
                        <path
                            d="M157.87 25.0923C156.507 25.0923 155.31 24.801 154.28 24.2185C153.249 23.6359 152.443 22.8277 151.861 21.7938C151.288 20.76 151.001 19.5703 151.001 18.2246C151.001 16.7723 151.284 15.5128 151.849 14.4462C152.414 13.3713 153.199 12.5385 154.205 11.9477C155.21 11.3569 156.374 11.0615 157.695 11.0615C159.091 11.0615 160.276 11.3856 161.248 12.0338C162.229 12.6738 162.956 13.5805 163.43 14.7538C163.903 15.9272 164.082 17.3097 163.966 18.9015H160.986V17.8185C160.978 16.3744 160.72 15.32 160.213 14.6554C159.706 13.9908 158.909 13.6585 157.82 13.6585C156.59 13.6585 155.676 14.0359 155.078 14.7908C154.479 15.5374 154.18 16.6328 154.18 18.0769C154.18 19.4226 154.479 20.4646 155.078 21.2031C155.676 21.9415 156.548 22.3108 157.695 22.3108C158.435 22.3108 159.071 22.1508 159.603 21.8308C160.143 21.5026 160.558 21.0308 160.849 20.4154L163.816 21.3015C163.301 22.4995 162.503 23.4308 161.423 24.0954C160.351 24.76 159.166 25.0923 157.87 25.0923ZM153.233 18.9015V16.6615H162.495V18.9015H153.233Z"
                            fill="#111827"></path>
                        <path
                            d="M24.5473 11.8941C25.1905 12.5063 25.2068 13.5149 24.5837 14.1468L18.7585 20.054C18.1354 20.686 17.1087 20.702 16.4654 20.0898C15.8222 19.4776 15.8059 18.469 16.429 17.8371L22.2542 11.9299C22.8773 11.2979 23.904 11.2819 24.5473 11.8941Z"
                            fill="url(#paint0_linear_9129_4680)"></path>
                        <path fill-rule="evenodd" clip-rule="evenodd"
                            d="M0 4.54673C0 2.03564 2.07211 0 4.62819 0H21.5399V0.00124069C28.9908 0.0998525 35 6.06429 35 13.4075C35 20.8123 28.8897 26.8151 21.3523 26.8151C18.6648 26.8151 16.1587 26.052 14.0463 24.7342L6.58815 31.9057C4.13431 34.2652 0 32.5573 0 29.1841V4.54673ZM11.5194 22.7055C9.15709 20.295 7.70452 17.0179 7.70452 13.4075C7.70452 12.5277 8.43056 11.8144 9.32619 11.8144C10.2218 11.8144 10.9479 12.5277 10.9479 13.4075C10.9479 19.0526 15.6061 23.6288 21.3523 23.6288C27.0985 23.6288 31.7567 19.0526 31.7567 13.4075C31.7567 7.76248 27.0985 3.18626 21.3523 3.18626H4.62819C3.86336 3.18626 3.24334 3.79536 3.24334 4.54673V29.1841C3.24334 29.7351 3.91866 30.014 4.31948 29.6286L11.5194 22.7055Z"
                            fill="url(#paint1_linear_9129_4680)"></path>
                        <defs>
                            <linearGradient id="paint0_linear_9129_4680" x1="35" y1="1.89063" x2="1.11152" y2="33.4573"
                                gradientUnits="userSpaceOnUse">
                                <stop stop-color="#7C3AED"></stop>
                                <stop offset="0.993738" stop-color="#4F46E5"></stop>
                            </linearGradient>
                            <linearGradient id="paint1_linear_9129_4680" x1="35" y1="1.89063" x2="1.11152" y2="33.4573"
                                gradientUnits="userSpaceOnUse">
                                <stop stop-color="#7C3AED"></stop>
                                <stop offset="0.993738" stop-color="#4F46E5"></stop>
                            </linearGradient>
                        </defs>
                    </svg>
                </a>

                <div class="flex justify-between items-center mx-16 md:mx-52 mb-10">
                    <a href="https://twitter.com/mashinooteam" target="_blank"
                        class="block text-gray-900 transition-all duration-500 hover:text-indigo-600">
                        <svg class="w-[1.688rem] h-[1.688rem]" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"
                            fill="none">
                            <path
                                d="M11.3214 8.93666L16.4919 3.05566H15.2667L10.7772 8.16205L7.1914 3.05566H3.05566L8.47803 10.7774L3.05566 16.9446H4.28097L9.022 11.552L12.8088 16.9446H16.9446L11.3211 8.93666H11.3214ZM9.64322 10.8455L9.09382 10.0765L4.72246 3.95821H6.60445L10.1322 8.8959L10.6816 9.66481L15.2672 16.083H13.3852L9.64322 10.8458V10.8455Z"
                                fill="currentColor" />
                        </svg>
                    </a>
                    <a href="https://instagram.com/mashinoo.team" target="_blank"
                        class="block text-gray-900 transition-all duration-500 hover:text-indigo-600">
                        <svg class="w-[1.688rem] h-[1.688rem]" viewBox="0 0 29 29" fill="none"
                            xmlns="http://www.w3.org/2000/svg">
                            <path
                                d="M9.76556 14.8811C9.76556 12.3243 11.8389 10.2511 14.3972 10.2511C16.9555 10.2511 19.03 12.3243 19.03 14.8811C19.03 17.4379 16.9555 19.5111 14.3972 19.5111C11.8389 19.5111 9.76556 17.4379 9.76556 14.8811ZM7.26117 14.8811C7.26117 18.82 10.456 22.0129 14.3972 22.0129C18.3385 22.0129 21.5333 18.82 21.5333 14.8811C21.5333 10.9422 18.3385 7.7493 14.3972 7.7493C10.456 7.7493 7.26117 10.9422 7.26117 14.8811ZM20.1481 7.46652C20.148 7.79616 20.2457 8.11843 20.4288 8.39258C20.6119 8.66674 20.8723 8.88046 21.177 9.00673C21.4817 9.133 21.8169 9.16614 22.1405 9.10196C22.464 9.03778 22.7612 8.87916 22.9945 8.64617C23.2278 8.41318 23.3868 8.11627 23.4513 7.79299C23.5157 7.46972 23.4829 7.13459 23.3568 6.83C23.2307 6.5254 23.017 6.26502 22.7428 6.08178C22.4687 5.89853 22.1463 5.80065 21.8164 5.80052H21.8158C21.3737 5.80073 20.9497 5.9763 20.637 6.28867C20.3243 6.60104 20.1485 7.02467 20.1481 7.46652ZM8.78274 26.1863C7.42782 26.1246 6.69138 25.8991 6.20197 25.7085C5.55314 25.4561 5.0902 25.1554 4.60346 24.6696C4.11672 24.1839 3.81543 23.7216 3.56395 23.0732C3.37317 22.5843 3.14748 21.8481 3.08588 20.494C3.01851 19.03 3.00506 18.5902 3.00506 14.8812C3.00506 11.1722 3.01962 10.7336 3.08588 9.26841C3.14759 7.9143 3.37495 7.17952 3.56395 6.68919C3.81654 6.04074 4.11739 5.57808 4.60346 5.09163C5.08953 4.60519 5.55203 4.30408 6.20197 4.05274C6.69116 3.86208 7.42782 3.63652 8.78274 3.57497C10.2476 3.50763 10.6877 3.49419 14.3972 3.49419C18.1068 3.49419 18.5473 3.50874 20.0134 3.57497C21.3683 3.63663 22.1035 3.86385 22.5941 4.05274C23.243 4.30408 23.7059 4.60585 24.1926 5.09163C24.6794 5.57741 24.9796 6.04074 25.2322 6.68919C25.4229 7.17808 25.6486 7.9143 25.7102 9.26841C25.7776 10.7336 25.7911 11.1722 25.7911 14.8812C25.7911 18.5902 25.7776 19.0287 25.7102 20.494C25.6485 21.8481 25.4217 22.5841 25.2322 23.0732C24.9796 23.7216 24.6787 24.1843 24.1926 24.6696C23.7066 25.155 23.243 25.4561 22.5941 25.7085C22.105 25.8992 21.3683 26.1247 20.0134 26.1863C18.5485 26.2536 18.1084 26.2671 14.3972 26.2671C10.686 26.2671 10.2472 26.2536 8.78274 26.1863ZM8.66768 1.0763C7.18823 1.14363 6.17729 1.37808 5.29443 1.72141C4.3801 2.07597 3.60608 2.55163 2.83262 3.32341C2.05916 4.09519 1.58443 4.86997 1.22966 5.78374C0.88612 6.66663 0.651535 7.67641 0.584162 9.15497C0.515676 10.6359 0.5 11.1093 0.5 14.8811C0.5 18.6529 0.515676 19.1263 0.584162 20.6072C0.651535 22.0859 0.88612 23.0955 1.22966 23.9784C1.58443 24.8916 2.05927 25.6673 2.83262 26.4387C3.60597 27.2102 4.3801 27.6852 5.29443 28.0407C6.17896 28.3841 7.18823 28.6185 8.66768 28.6859C10.1502 28.7532 10.6232 28.77 14.3972 28.77C18.1713 28.77 18.645 28.7543 20.1268 28.6859C21.6063 28.6185 22.6166 28.3841 23.5 28.0407C24.4138 27.6852 25.1884 27.2105 25.9618 26.4387C26.7353 25.667 27.209 24.8916 27.5648 23.9784C27.9083 23.0955 28.144 22.0857 28.2103 20.6072C28.2777 19.1252 28.2933 18.6529 28.2933 14.8811C28.2933 11.1093 28.2777 10.6359 28.2103 9.15497C28.1429 7.6763 27.9083 6.66608 27.5648 5.78374C27.209 4.87052 26.7341 4.09641 25.9618 3.32341C25.1896 2.55041 24.4138 2.07597 23.5011 1.72141C22.6166 1.37808 21.6062 1.14252 20.1279 1.0763C18.6461 1.00897 18.1724 0.992188 14.3983 0.992188C10.6243 0.992188 10.1502 1.00785 8.66768 1.0763Z"
                                fill="currentColor" />
                        </svg>
                    </a>
                    <a href="https://t.me/Niamo_84"
                        class="block text-gray-900 transition-all duration-500 hover:text-indigo-600">
                        <svg width="42px" height="42px" viewBox="0 0 24 24" fill="none"
                            class="fill-black hover:fill-indigo-600 transition-all duration-500"
                            xmlns="http://www.w3.org/2000/svg">
                            <path
                                d="M12 4C10.4178 4 8.87103 4.46919 7.55544 5.34824C6.23985 6.22729 5.21447 7.47672 4.60897 8.93853C4.00347 10.4003 3.84504 12.0089 4.15372 13.5607C4.4624 15.1126 5.22433 16.538 6.34315 17.6569C7.46197 18.7757 8.88743 19.5376 10.4393 19.8463C11.9911 20.155 13.5997 19.9965 15.0615 19.391C16.5233 18.7855 17.7727 17.7602 18.6518 16.4446C19.5308 15.129 20 13.5823 20 12C20 9.87827 19.1571 7.84344 17.6569 6.34315C16.1566 4.84285 14.1217 4 12 4ZM15.93 9.48L14.62 15.67C14.52 16.11 14.26 16.21 13.89 16.01L11.89 14.53L10.89 15.46C10.8429 15.5215 10.7824 15.5715 10.7131 15.6062C10.6438 15.6408 10.5675 15.6592 10.49 15.66L10.63 13.66L14.33 10.31C14.5 10.17 14.33 10.09 14.09 10.23L9.55 13.08L7.55 12.46C7.12 12.33 7.11 12.03 7.64 11.83L15.35 8.83C15.73 8.72 16.05 8.94 15.93 9.48Z" />
                        </svg>
                    </a>
                </div>
            </div>
        </div>
    </footer>
`






export const registerCarwashPage = (provinces: TGetProvincesResponse) => `
  <div id="carwashStep3" class="step">
    <h2 class="text-xl font-bold mb-6 text-gray-800 border-b pb-2">
      ثبت اطلاعات کارواش
    </h2>
    <div class="max-w-md mx-auto">

      <!-- نام -->
      <div class="mb-4">
        <label for="carwashName" class="block text-gray-700 mb-2">نام کارواش</label>
        <input type="text" id="carwashName" class="w-full px-4 py-2 border rounded-lg" placeholder="مثال: کارواش پاک"/>
      </div>

      <!-- تلفن -->
      <div class="mb-4">
        <label for="carwashPhoneNumber" class="block text-gray-700 mb-2">تلفن ثابت</label>
        <input type="tel" id="carwashPhoneNumber" class="w-full px-4 py-2 border rounded-lg" placeholder="مثال: ۰۲۱۸۸۷۶۵۴۳۲"/>
      </div>

      <!-- مجوز -->
      <div class="mb-4">
        <label for="carwashLicense" class="block text-gray-700 mb-2">شماره مجوز</label>
        <input type="text" id="carwashLicense" class="w-full px-4 py-2 border rounded-lg" placeholder="شماره مجوز کسب"/>
      </div>

      <!-- آدرس -->
      <div class="mb-4">
        <label for="carwashAddress" class="block text-gray-700 mb-2">آدرس</label>
        <textarea id="carwashAddress" class="w-full px-4 py-2 border rounded-lg" rows="3" placeholder="آدرس کامل"></textarea>
      </div>

      <!-- عکس‌ها -->
      <div class="mb-4">
        <label class="text-gray-600 text-sm block mb-1">تصویر پروفایل</label>
        <input type="file" id="profile_picture" name="profile_picture" class="w-full border px-3 py-2 rounded text-sm text-gray-600"/>
      </div>

      <div class="mb-4">
        <label class="text-gray-600 text-sm block mb-1">عکس محیط کارواش</label>
        <input type="file" id="carwash_photo" name="carwash_photo" class="w-full border px-3 py-2 rounded text-sm text-gray-600"/>
      </div>
        <div class="mb-4">
        <label class="text-gray-600 text-sm block mb-1">عکس دوم از محیط کارواش(اختیاری)</label>
        <input type="file" id="optional_image" name="optional_image" class="w-full border px-3 py-2 rounded text-sm text-gray-600"/>
      </div>

      <div class="mb-4">
        <label class="text-gray-600 text-sm block mb-1">تصویر مجوز</label>
        <input type="file" id="license_image" name="license_image" class="w-full border px-3 py-2 rounded text-sm text-gray-600"/>
      </div>

      <!-- استان و شهر -->
      <div class="mb-4">
        <select id="provinces" class="w-full border px-4 py-2 rounded-lg">
          <option value="" disabled selected>انتخاب استان</option>
          ${provinces.map(p => `<option value="${p.id}">${p.name}</option>`).join("")}
        </select>
      </div>

      <div class="mb-4">
        <select id="cities" class="w-full border px-4 py-2 rounded-lg">
          <option value="">انتخاب شهر</option>
        </select>
      </div>

      <!-- دکمه -->
      <button id="registerCarwashBtn" class="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition">
        ثبت اطلاعات
      </button>
    </div>
  </div>
`;


export const selectCarwashPage = (carwashes: TGetAllCarwash, initialNameValue: string) => `
  <div id="userStep6" class="step">
    <h2 class="text-xl font-bold mb-6 text-gray-800 border-b pb-2">
      انتخاب کارواش
    </h2>
    <div class="mb-4">
      <form class="flex items-center mb-4" id="searchCarwash">
        <div class="flex-1">
          <input
            type="text"
            name="search-name-input"
            value="${initialNameValue}"
            id="search-name-input"
            class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            placeholder="جستجوی کارواش..."
          />
        </div>
        <button
          class="mr-2 bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition"
        >
          <i class="fas fa-search"></i>
        </button>
      </form>
      <form class="flex space-x-4 space-x-reverse mb-4" id="filterByForm">
        <select  
          id="filterByPrice"
          name="filterByPrice"
          class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 min-w-fit edit"
        >
          <option value="">فیلتر بر اساس قیمت</option>
          <option value="0">ارزان ترین</option>
          <option value="1">گران ترین</option>
        </select>
      </div>
    </div>

    <div class="space-y-4">
    ${carwashes.map((c) => {
  return `
     <div
       class="carwash-card bg-white border border-gray-200 rounded-lg p-4 shadow-sm transition cursor-pointer"
     >
       <div class="flex items-start">
         <div class="mr-4">
           <div
             class="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center"
           >
             <i class="fas fa-car-wash text-blue-600 text-2xl"></i>
           </div>
         </div>
         <div class="flex-1 p-[15px]">
           <div class="flex justify-between items-start">
             <h3 class="font-bold text-lg">${c.name}</h3>
             <div class="flex items-center">
               <span class="text-yellow-500 ml-1">${c.average_rating ?? 0}</span>
               <i class="fas fa-star text-yellow-500"></i>
             </div>
           </div>
           <p class="text-gray-600 text-sm mt-1">
            ${c.address}
           </p>
           <div class="mt-3 flex justify-end items-center">
             <a
             href="/user/select-carwash/${c.id}"
               class="select-carwash-btn bg-blue-600 text-white py-1 px-3 rounded-lg text-sm hover:bg-blue-700 transition"
               data-id="1"
             >
               انتخاب
             </a>
           </div>
         </div>
       </div>
     </div>
     `
}).join('')
  }
    </div>
  </div>
`

export const paymentPage = (reservedInfo: IReserveInfo) => `
  <div id="userStep7" class="step">
    <h2 class="text-xl font-bold mb-6 text-gray-800 border-b pb-2">
      پرداخت
    </h2>
    <div class="max-w-md mx-auto">
      <div class="bg-white border border-gray-200 rounded-lg p-6 mb-6">
        <h3 class="font-bold text-lg mb-4">خلاصه سفارش</h3>

        <div class="mb-4">
          <div class="flex justify-between py-2 border-b">
            <span class="text-gray-600">کارواش:</span>
            <span class="font-medium">${reservedInfo.carwash.name}</span>
          </div>
          <div class="flex justify-between py-2 border-b">
            <span class="text-gray-600">خودرو:</span>
            <span class="font-medium">${reservedInfo.info.length > 0 ? reservedInfo.info[0].car_model : ''} - ${reservedInfo.info.length > 0 ? reservedInfo.info[0].car_type : ''}</span>
          </div>
          <div class="flex justify-between py-2 border-b">
            <span class="text-gray-600">تاریخ و زمان:</span>
            <span class="font-medium">${reservedInfo.times.length > 0 ? `${reservedInfo.times[0].startTime} - ${reservedInfo.times[0].date}` : ''}</span>
          </div>

          
         <div class="py-3">
  <ul class="space-y-2">
${reservedInfo.serv.map((service) => {
  return `
    <li class="flex justify-between">
      <label class="flex items-center space-x-2">
        <input 
          type="checkbox" 
          data-id="${service.id}" 
          data-name="${service.name}" 
          data-price="${service.price}" 
        />
        <span>${service.name}</span>
      </label>
      <span>${service.price} تومان</span>
    </li>
  `;
}).join("")}
</ul>

</div>

<div class="flex justify-between py-2 border-t border-b font-bold text-lg mt-4">
  <span>جمع کل:</span>
  <span id="totalPrice">0 تومان</span>
</div>`

setupCheckboxListeners();


`
      <button
        id="confirmPaymentBtn"
        class="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
      >
        تایید
      </button>
    </div>
  </div>
`





// export const transactionResultPage = `
//   <div id="userStep8" class="step">
//     <div class="max-w-md mx-auto text-center">
//       <div class="bg-green-100 text-green-800 p-4 rounded-lg mb-6">
//         <i class="fas fa-check-circle text-4xl mb-3"></i>
//         <h2 class="text-xl font-bold mb-2">نوبت شما با موفقیت ثبت شد!</h2>
//         <p class="text-sm">کد رهگیری: CW-2023-58741</p>
//       </div>

//       <div
//         class="bg-white border border-gray-200 rounded-lg p-6 mb-6 text-right"
//       >
//         <h3 class="font-bold text-lg mb-4">جزئیات نوبت</h3>

//         <div class="space-y-3">
//           <div class="flex justify-between">
//             <span class="text-gray-600">کارواش:</span>
//             <span class="font-medium">کارواش پاک</span>
//           </div>
//           <div class="flex justify-between">
//             <span class="text-gray-600">آدرس:</span>
//             <span class="font-medium"
//               >تهران، خیابان ولیعصر، کوچه شهید فلانی</span
//             >
//           </div>
//           <div class="flex justify-between">
//             <span class="text-gray-600">تلفن:</span>
//             <span class="font-medium">۰۲۱-۸۸۷۶۵۴۳۲</span>
//           </div>
//           <div class="flex justify-between">
//             <span class="text-gray-600">خودرو:</span>
//             <span class="font-medium">پژو ۲۰۶ - سفید (۱۲۳۴۵ ایران)</span>
//           </div>
//           <div class="flex justify-between">
//             <span class="text-gray-600">تاریخ و زمان:</span>
//             <span class="font-medium">۱۴۰۲/۰۵/۲۰ - ۱۰:۰۰</span>
//           </div>
//           <div class="flex justify-between">
//             <span class="text-gray-600">خدمات:</span>
//             <span class="font-medium">روشویی، خشک شویی</span>
//           </div>
//           <div
//             class="flex justify-between font-bold text-lg mt-4 pt-3 border-t"
//           >
//             <span>مبلغ پرداختی:</span>
//             <span>۱۳۰,۰۰۰ تومان</span>
//           </div>
//         </div>
//       </div>

//       <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
//         <div class="flex items-start">
//           <i class="fas fa-bell text-blue-500 text-xl mt-1 ml-2"></i>
//           <div>
//             <h4 class="font-bold text-blue-800">یادآوری نوبت</h4>
//             <p class="text-sm text-blue-600">
//               ۱ ساعت قبل از نوبت، پیام یادآوری برای شما ارسال خواهد شد.
//             </p>
//           </div>
//         </div>
//       </div>

//       <a
//         href="/"
//         id="backToHomeBtn"
//         class="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
//       >
//         بازگشت به صفحه اصلی
//       </a>
//     </div>
//   </div>
// `

export const setWorkingHoursPage = `
  <form id="setWorkingHoursForm" class="step">
    <h2 class="text-xl font-bold mb-6 text-gray-800 border-b pb-2">
      زمان‌های کاری
    </h2>
    <div class="max-w-md mx-auto">
      <div class="mb-6">
        <h3 class="font-medium mb-3">روزهای کاری:</h3>
        ${[0, 1, 2, 3, 4, 5, 6].map((item, index) => {
  return `<div class="flex flex-col gap-2">
            <label
              class="flex items-center p-2 border border-gray-300 rounded-lg cursor-pointer"
              for="day-${index + 1}"
            >
              <input
                type="checkbox"
                name="day-${index + 1}"
                id="day-${index + 1}"
                class="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
              />
              <span class="mr-2">${DAYS[item]}</span>
            </label>
            <div class="mb-6">
              <h3 class="font-medium mb-3">ساعت کاری:</h3>
              <div class="flex items-center space-x-4 space-x-reverse">
                <div class="flex-1">
                  <label for="startTime-${index + 1}" class="block text-gray-700 mb-1"
                    >از ساعت</label
                  >
                  <select
                    id="startTime-${index + 1}"
                    name="startTime-${index + 1}"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="08:00:00">۸:۰۰</option>
                    <option value="09:00:00">۹:۰۰</option>
                    <option value="10:00:00">۱۰:۰۰</option>
                    <option value="11:00:00">۱۱:۰۰</option>
                    <option value="12:00:00">۱۲:۰۰</option>
                  </select>
                </div>
                <div class="flex-1">
                  <label for="endTime-${index + 1}" class="block text-gray-700 mb-1"
                    >تا ساعت</label
                  >
                  <select
                    id="endTime-${index + 1}"
                    name="endTime-${index + 1}"
                    class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="13:00:00">۱۳:۰۰</option>
                    <option value="14:00:00">۱۴:۰۰</option>
                    <option value="15:00:00">۱۵:۰۰</option>
                    <option value="16:00:00">۱۶:۰۰</option>
                    <option value="17:00:00">۱۷:۰۰</option>
                    <option value="17:00:00">۱۸:۰۰</option>
                    <option value="17:00:00">۱۹:۰۰</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
          `}).join("")}
      </div>

      <button
        id="setWorkingHoursBtn"
        class="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
      >
        ذخیره زمان‌های کاری
      </button>
    </div>
  </form>
`

export const setServicesPage = `
  <form id="setServicesForm" class="step">
    <h2 class="text-xl font-bold mb-6 text-gray-800 border-b pb-2">
      خدمات و تعرفه‌ها
    </h2>
    <div class="max-w-md mx-auto">
      <div class="mb-6">
        <h3 class="font-medium mb-3">خدمات ارائه شده:</h3>
        <div class="space-y-4">
          <div id="services-container" class="flex gap-2 flex-col justify-center">
          </div>

          <!-- Add New Service -->
          <section class="bg-gray-50 border border-gray-200 rounded-lg p-4" id="addNewServiceForm">
            <div class="mb-3">
              <label for="newServiceName" class="block text-gray-700 mb-1">نام خدمت جدید</label>
              <input
                type="text"
                id="serviceName"
                name="serviceName"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="مثال: صفر شویی"
              />
            </div>
            <div class="flex items-center space-x-4 space-x-reverse">
              <div class="flex-1">
                <label for="servicePrice" class="block text-gray-700 mb-1">قیمت (تومان)</label>
                <input
                  type="number"
                  id="servicePrice"
                  name="servicePrice"
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="مثال: 120000"
                />
              </div>
            </div>
            <button
              id="addNewServiceBtn"
              type="button"
              class="w-full mt-3 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
            >
              افزودن خدمت
            </button>
          </section>
        </div>
      </div>

      <button
        id="saveServicesBtn"
        class="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
      >
        ذخیره خدمات
      </button>
    </div>
  </form>
`

export const carwashDashboardPage = (allBookings: IBooking[], lastBookings: IBooking[], todayBookings: IBooking[], carwashData: TGetCarwashInfoByCarwashResponse, allBookingsGuest: IBookingGuest[], _match: Match | undefined, _isLogin: boolean) => {
  const currentPath = window.location.pathname;

  return `
        
<div id="carwashStep6" class="step">
<div class="flex items-center justify-between px-4 md:px-6 lg:px-8 mb-6 border-b pb-3">
  <h2 class="text-xl font-bold text-gray-800">
    پنل مدیریت کارواش
  </h2>

  <a href="/carwash/cart"
    class="text-sm md:text-base px-4 py-2 rounded-lg font-medium transition 
      ${currentPath.startsWith('/carwash/cart') ? "bg-white text-blue-600 border border-blue-600" : "bg-blue-700 text-white hover:bg-blue-800"}">
    کیف پول
  </a>
</div>



    <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <!-- Today's Appointments -->
      <div class="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
        <div class="flex items-center justify-between mb-3">
          <h3 class="font-bold">نوبت‌های امروز</h3>
          <div
            class="bg-blue-100 text-blue-800 rounded-full w-8 h-8 flex items-center justify-center"
          >
            <span>${todayBookings.length}</span>
          </div>
        </div>
        <div class="space-y-2">
        ${todayBookings.slice(0, 3).map((booking) => {
    return `
        <div class="flex items-center justify-between py-2 border-b">
          <div>
            <p class="font-medium">${booking.car.car_type} ${booking.car.car_model}</p>
            <p class="text-sm text-gray-500">${booking.services.map((b) => b.name).join(",")}</p>
          </div>
          <span class="text-blue-600 font-medium">${format(booking.time_slot.start_time, "HH:mm")}</span>
        </div>
        `
  }).join("")
    }
        </div>
      </div>

      <!-- Recent Appointments -->
      <div class="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
        <div class="flex items-center justify-between mb-3">
          <h3 class="font-bold">آخرین نوبت‌ها</h3>
          <div
            class="bg-green-100 text-green-800 rounded-full w-8 h-8 flex items-center justify-center"
          >
            <span>${lastBookings.length}</span>
          </div>
        </div>
        <div class="space-y-2">
        ${lastBookings.slice(0, 3).map((booking) => {
      return `
          <div class="flex items-center justify-between py-2 border-b">
            <div>
              <p class="font-medium">${booking.car.car_type} ${booking.car.car_model}</p>

              <p class="text-sm text-gray-500">${relativeDayAndTime(booking.time_slot.start_time)}</p>
            </div>
            <span class="text-green-600 font-medium">${booking.services.reduce((arr, current) => arr + current.price, 0)} تومان</span>
          </div>
          `
    }).join("")}
        </div>
      </div>

      <!-- Statistics -->
      <div class="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
        <div class="flex items-center justify-between mb-3">
          <h3 class="font-bold">آمار هفتگی</h3>
          <div
            class="bg-purple-100 text-purple-800 rounded-full w-8 h-8 flex items-center justify-center"
          >
            <span>۱۲</span>
          </div>
        </div>
        <div class="space-y-3">
          <div>
            <div class="flex justify-between mb-1">
              <span class="text-sm font-medium text-gray-700"
                >میانگین درآمد روزانه</span
              >
              <span class="text-sm font-medium text-purple-600"
                >۴۵۰,۰۰۰ تومان</span
              >
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div
                class="bg-purple-600 h-2 rounded-full"
                style="width: 70%"
              ></div>
            </div>
          </div>
          <div>
            <div class="flex justify-between mb-1">
              <span class="text-sm font-medium text-gray-700"
                >پرطرفدارترین خدمت</span
              >
              <span class="text-sm font-medium text-purple-600"
                >روشویی</span
              >
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div
                class="bg-purple-600 h-2 rounded-full"
                style="width: 85%"
              ></div>
            </div>
          </div>
          <div>
            <div class="flex justify-between mb-1">
              <span class="text-sm font-medium text-gray-700"
                >رضایت مشتریان</span
              >
              <span class="text-sm font-medium text-purple-600"
                >۴.۸ از ۵</span
              >
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div
                class="bg-purple-600 h-2 rounded-full"
                style="width: 96%"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Appointments Table -->
    <div
      class="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden mb-8"
    >
      <div class="px-6 py-4 border-b flex justify-between items-center">
        <h3 class="font-bold">همه نوبت‌ها</h3>
        <div class="flex items-center space-x-4 space-x-reverse">
          <select
            class="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            id="filterBookingsByDate"
          >
            <option value="">فیلتر بر اساس تاریخ</option>
            <option value="today" ${getSearchParam("date") === 'today' && 'selected'}>امروز</option>
            <option value="thisWeek" ${getSearchParam("date") === 'thisWeek' && 'selected'}>هفته جاری</option>
            <option value="thisMonth" ${getSearchParam("date") === 'thisMonth' && 'selected'}>ماه جاری</option>
          </select>
          <button
            class="bg-blue-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-blue-700 transition"
            id="excelBtn"
          >
            <i class="fas fa-download ml-1"></i> خروجی Excel
          </button>
        </div>
      </div>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200" id="reservations">
          <thead class="bg-gray-50">
            <tr>
              <th
                class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                کد نوبت
              </th>
              <th
                class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                تاریخ
              </th>
              <th
                class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                خودرو
              </th>
              <th
                class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                خدمات
              </th>
              <th
                class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                مبلغ
              </th>
              <th
                class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                  روش پرداخت
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200 max-h-[350px] overflow-y-auto">
          ${allBookings.map((booking) => {
      return `
           <tr>
             <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
               ${booking.tracking_code}
             </td>
             <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
             ${relativeDayAndTime(booking.time_slot.start_time)}
             </td>
             <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
             ${booking.car.car_type} ${booking.car.car_model}
             </td>
             <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
             ${booking.services.map((b) => b.name).join(",")}
             </td>
             <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
             ${booking.services.reduce((arr, current) => arr + current.price, 0)} تومان
             </td>
             <td class="px-6 py-4 whitespace-nowrap text-center">
               <span
                 class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                 ${getPaymentMethodDisplay(booking.payment_method)}
               </span>
             </td>
           </tr>
           `
    }).join("")}
          </tbody>
        </table>
      </div>
    </div>

    <!-- Appointments Table -->
    <div
      class="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden mb-8"
    >
      <div class="px-6 py-4 border-b flex justify-between items-center">
        <h3 class="font-bold">همه نوبت‌های حضوری</h3>
        <div class="flex items-center space-x-4 space-x-reverse">
          <select
            class="px-3 py-1 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            id="filterBookingsByDate"
          >
            <option value="">فیلتر بر اساس تاریخ</option>
            <option value="today" ${getSearchParam("date") === 'today' && 'selected'}>امروز</option>
            <option value="thisWeek" ${getSearchParam("date") === 'thisWeek' && 'selected'}>هفته جاری</option>
            <option value="thisMonth" ${getSearchParam("date") === 'thisMonth' && 'selected'}>ماه جاری</option>
          </select>
          <button
            class="bg-blue-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-blue-700 transition"
            id="excelBtn"
          >
            <i class="fas fa-download ml-1"></i> خروجی Excel
          </button>
          
          <a href="/carwash/addCustomer"
            class="bg-purple-600 text-white px-3 py-1 rounded-lg text-sm hover:bg-purple-700 transition"
            id="excelBtn"
          >
            <i class="fas fa-download ml-1"></i> اضافه کردن مشتری
          </a>
        </div>
      </div>
      <div class="overflow-x-auto">
       <table class="min-w-full divide-y divide-gray-200" id="reservationsGuest">
          <thead class="bg-gray-50">
            <tr>
              <th
                class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                نام مشتری
              </th>
              <th
                class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                تاریخ
              </th>
              <th
                class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                خودرو
              </th>
              <th
                class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                خدمات
              </th>
              <th
                class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                مبلغ
              </th>
              <th
                class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                شماره همراه
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200 max-h-[350px] overflow-y-auto">
                  ${allBookingsGuest.map((booking) => {
      return `
                <tr>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
                   ${booking.customer_name ?? "-"}
                </td>

                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
                    ${booking.time_slot ? relativeDayAndTime(booking.time_slot.start_time) : "بدون زمان"}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
                    ${booking.car ? `${booking.car.car_type} ${booking.car.car_model}` : "نامشخص"}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
                    ${booking.services?.map((b) => b.name).join(",") ?? "بدون خدمات"}
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
                    ${booking.services?.reduce((sum, s) => sum + s.price, 0) ?? 0} تومان
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-center">
                   ${booking.customer_phone ?? "-"}
                  </td>

                </tr>
              `
    }).join("")}
          </tbody>
        </table>
      </div>
    </div>
  
    <!-- Settings -->
    <form class="bg-white border border-gray-200 rounded-lg shadow-sm p-6" id="carwashSettings">
      <h3 class="font-bold text-lg mb-4">تنظیمات کارواش</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <h4 class="font-medium mb-3">اطلاعات پایه</h4>
          <div class="space-y-4">
            <div>
              <label class="block text-gray-700 mb-1">نام کارواش</label>
              <input
                type="text"
                name="carwashName"
                id="carwashName"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value="${carwashData.name}"
              />
            </div>
            <div>
              <label class="block text-gray-700 mb-1">شماره تلفن</label>
              <input
                type="text"
                name="carwashPhone"
                id="carwashPhone"
                class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value="${carwashData.phone_number}"
              />
            </div>
          </div>
        </div>
      </div>
      <div class="mt-6">
        <button
          class="bg-blue-600 text-white py-2 px-6 rounded-lg hover:bg-blue-700 transition"
        >
          ذخیره تغییرات
        </button>
      </div>
    </form>
  </div>
`}

export const selectSingleCarwashPage = (data: IGetSingleCarwashInfoResponse) => `
  <div id="userStep4" class="step">
    <h2 class="text-xl font-bold mb-6 text-gray-800 border-b pb-2">
      انتخاب خدمات
    </h2>
    <div class="max-w-md mx-auto">
      <div class="mb-6">
        <h3 class="font-medium text-gray-700 mb-3">
          خدمات مورد نیاز را انتخاب کنید:
        </h3>
        <div class="space-y-3" id="serviceItems">
        ${data.services.map((service, index) => {
  return `
          <div class="flex items-center">
            <input
              type="checkbox"
              id="serviceItemCheckbox-${index + 1}"
              data-id="${service.id}"
              data-name="${service.name}"
              data-price="${service.price}"
              class="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
            />
            <label for="washService" class="mr-2 text-gray-700">
             ${service.name}
            </label>
          </div>
          `
}).join("")}
        </div>
      </div>
    </div>
  </div>
  <div id="userStep5" class="step">
    <h2 class="text-xl font-bold mb-6 text-gray-800 border-b pb-2">
      انتخاب زمان مراجعه
    </h2>
    ${groupTimeslotsByDay(data.available_timeslots).map((item) => {
  return `<div class="flex flex-col gap-2">
        <div
          class="flex items-center p-2 border border-gray-300 rounded-lg w-fit"
        >
            <h3 class="text-blue-600 rounded focus:ring-blue-500">${item.dayName}</h3>
        </div>
        <div class="mb-6">
          <h3 class="font-medium mb-3">ساعت کاری:</h3>
          <div class="flex items-center space-x-4 space-x-reverse">
            <div class="grid grid-cols-3 gap-3">
            ${item.times.map((time) => {
    return `
              <button class="time-slot bg-gray-100 py-2 px-4 rounded-lg ${!time.is_reserved ? "hover:scale-110" : "text-gray-400"}" ${time.is_reserved && "disabled"} data-id="${time.id}" data-date="${item.day}" data-startTime="${time.start_time}">
               ${time.start_time}
             </button>
             `
  }).join("")}
            </div>
          </div>
        </div>
      </div>
      `}).join("")}
                   <div class="mt-4">
           <label for="paymentMethod" class="block text-sm font-medium text-gray-700 mb-1">روش پرداخت</label>
           <select id="paymentMethod"
             class=" px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" required >
             <option value="in_place">پرداخت حضوری</option>
                <option value="wallet">استفاده از اعتبار</option>
             </select>
            </div>
    <div class="max-w-md mx-auto">
      <button
        id="selectCarwashServiceBtn"
        class="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
      >
        ادامه
      </button>
    </div>
  </div>
`

export const addCustomer = (data: { services: IService[], available_timeslots: ItimeSlot[] }) => `
  <div id="carwashStep4" class="step">
    <h2 class="text-xl font-bold mb-6 text-gray-800 border-b pb-2">
      ثبت مشتری حضوری
    </h2>
    <div class="max-w-md mx-auto">
      <div class="mb-4">
        <label for="carwashName" class="block text-gray-700 mb-2"
          >نام مشتری</label
        >
        <input
          type="text"
          id="carwashName"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="مثال: علی رضایی"
        />
      </div>
          
      <div class="mb-4">
        <label for="carwashPhoneNumber" class="block text-gray-700 mb-2"
          >شماره تماس</label
        >
        <input
          type="tel"
          id="carwashPhoneNumber"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="مثال: 09152685548"
        />
      </div>
      
      
      <div class="mb-4">
        <label for="carwashName" class="block text-gray-700 mb-2"
          >نام خودرو</label
        >
        <input
          type="text"
          id="carModel"
          class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          placeholder="مثال: پراید مشکی"
        />
      </div>


      <div id="userStep4" class="step">
    <h2 class="text-xl font-bold mb-6 text-gray-800 border-b pb-2">
      انتخاب خدمات
    </h2>
            <div class="space-y-3" id="serviceItems">

            

            
              ${data.services.map((service, index) => {
  return `
                <div class="flex items-center">
                  <input
                    type="checkbox"
                    id="serviceItemCheckbox-${index + 1}"
                    data-id="${service.id}"
                    data-name="${service.name}"
                    data-price="${service.price}"
                    class="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                  />
                  <label for="washService" class="mr-2 text-gray-700">
                  ${service.name}
                  </label>
                </div>
                `
                
}).join("")}

        </div>
        

<div class="mb-6">
     <div id="userStep5" class="step">
    <h2 class="text-xl font-bold mb-6 text-gray-800 border-b pb-2 mt-6">
      انتخاب زمان مراجعه
    </h2>
    ${groupTimeslotsByDay(data.available_timeslots).map((item) => {
  return `<div class="flex flex-col gap-2">
        <div
          class="flex items-center p-2 border border-gray-300 rounded-lg w-fit"
        >
            <h3 class="text-blue-600 rounded focus:ring-blue-500">${item.dayName}</h3>
        </div>
        <div class="mb-6">
          <h3 class="font-medium mb-3">ساعت کاری:</h3>
          <div class="flex items-center space-x-4 space-x-reverse">
            <div class="grid grid-cols-3 gap-3">
            ${item.times.map((time) => {
    return `
              <button class="time-slot bg-gray-100 py-2 px-4 rounded-lg ${!time.is_reserved ? "hover:scale-110" : "text-gray-400"}" ${time.is_reserved && "disabled"} data-id="${time.id}" data-date="${item.day}" data-startTime="${time.start_time}">
               ${time.start_time}
             </button>
             `
  }).join("")}
            </div>
          </div>
        </div>
      </div>
      `}).join("")}
        <button id="addCustomerBtn" class="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition">
        ثبت اطلاعات
      </button>
      </div>
    </div>
  </div>
`

// <button
//   id="selectServicesBtn"
//   class="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition"
// >
//   ادامه
// </button>

// <div class="mb-6">
//   <h3 class="font-medium mb-3">روش پرداخت:</h3>
//   <div class="space-y-3">
//     <div
//       class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-blue-500"
//     >
//       <input
//         type="radio"
//         id="walletPayment"
//         name="paymentMethod"
//         class="w-5 h-5 text-blue-600"
//         checked
//       />
//       <label for="walletPayment" class="mr-2 cursor-pointer flex-1"
//         >پرداخت از کیف پول</label
//       >
//       <span class="text-blue-600 font-medium"
//         >موجودی: ۲۰۰,۰۰۰ تومان</span
//       >
//     </div>

//     <div
//       class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:border-blue-500"
//     >
//       <input
//         type="radio"
//         id="onlinePayment"
//         name="paymentMethod"
//         class="w-5 h-5 text-blue-600"
//       />
//       <label for="onlinePayment" class="mr-2 cursor-pointer flex-1"
//         >پرداخت آنلاین</label
//       >
//       <img
//         src="https://zarinp.al/images/logo/zarinpal.svg"
//         alt="Zarinpal"
//         class="h-6"
//       />
//     </div>
//   </div>
// </div>

// <div class="mb-6">
//   <h3 class="font-medium mb-3">مدت زمان هر نوبت:</h3>
//   <div class="flex items-center space-x-4 space-x-reverse">
//     <div class="flex-1">
//       <select
//         id="slotDuration"
//         class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//       >
//         <option value="30">۳۰ دقیقه</option>
//         <option value="45">۴۵ دقیقه</option>
//         <option value="60" selected>۱ ساعت</option>
//         <option value="90">۱.۵ ساعت</option>
//         <option value="120">۲ ساعت</option>
//       </select>
//     </div>
//   </div>
// </div>

// <div class="flex items-center">
//   <input
//     type="checkbox"
//     id="sendNotifications"
//     class="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
//     checked
//   />
//   <label for="sendNotifications" class="mr-2"
//     >ارسال نوتیفیکیشن به مشتریان</label
//   >
// </div>

// <div class="flex items-center mt-2">
//   <i class="fas fa-map-marker-alt text-blue-500 ml-1"></i>
//   <span class="text-sm text-gray-500">۱.۲ کیلومتر</span>
// </div>

// <select
//   id="filterByDistance"
//   name="filterByDistance"
//   class="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 edit"
// >
//   <option value="">فیلتر بر اساس فاصله</option>
//   <option value="near">نزدیک ترین</option>
//   <option value="far">دورترین</option>
// </select>

// <div>
//   <h4 class="font-medium mb-3">تنظیمات نوبت‌دهی</h4>
//   <div class="space-y-4">
//     <div class="flex items-center">
//       <input
//         type="checkbox"
//         id="allowOnlineBooking"
//         class="w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
//         checked
//       />
//       <label for="allowOnlineBooking" class="mr-2"
//         >فعال بودن نوبت‌دهی آنلاین</label
//       >
//     </div>
//   </div>
// </div>











//نمایش ساعت
//               ${item.times.map((time) => {
//     return `
//   <button class="time-slot bg-gray-100 py-2 px-4 rounded-lg ${!time.is_reserved ? "hover:scale-110" : "text-gray-400"}" ${time.is_reserved && "disabled"} data-id="${time.id}" data-date="${item.day}" data-startTime="${time.start_time}">
//    ${time.start_time}
//  </button>
//               `
//     }).join("")}


export const cartPage = (wallet: IWallet, referral: referral_code) => `
<div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
  <!-- کارت موجودی حساب -->
  <div class="bg-white border border-gray-200 rounded-lg p-4 shadow-sm col-span-1 self-start">
    <div class="flex items-center justify-between">
      <h3 class="font-bold">موجودی حساب</h3>
      <div class="bg-green-100 text-green-800 rounded-full w-auto px-3 h-8 flex items-center justify-center">
        <span>${wallet.balance.toLocaleString()}</span>
      </div>
    </div>

        <div class="flex items-center justify-between mt-5 pt-3.5 border-t">
      <h3 class="font-bold">کد معرف</h3>
      <div class="bg-blue-100 text-blue-800 rounded-full w-auto px-3 h-8 flex items-center justify-center">
        <span>${referral.referral_code}</span>
      </div>
      </div>
      <p class="text-sm mt-3 text-center text-blue-500 font-bold">با معرفی دوستان خودتون 30 هزارتومن اعتبار بگیرید!</p>
  </div>
  

  <!-- جدول تراکنش‌ها -->
  <div class="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden col-span-1 md:col-span-2">
    <div class="px-6 py-4 border-b flex justify-between items-center">
      <h3 class="font-bold">تراکنش ها</h3>
    </div>
    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200" id="reservations">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">شماره تراکنش</th>
            <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">مقدار</th>
            <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">نوع تراکنش</th>
            <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">توضیحات</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200 max-h-[350px] overflow-y-auto">
          ${wallet.transactions.map((tx, i) => `
              <tr>
                <td class="px-6 py-4 text-center">${i + 1}</td>
                <td class="px-6 py-4 text-center">${tx.amount.toLocaleString()}</td>
                <td class="px-6 py-4 text-center">${transactionTypeMap[tx.transaction_type] || tx.transaction_type}</td>
                <td class="px-6 py-4 text-center">${tx.description}</td>
              </tr>
            `).join("")}
        </tbody>
      </table>
    </div>
  </div>
</div>

`;


export const carwashCartPage = (wallet: IWallet) => `
<div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">

<!-- کارت موجودی حساب -->
<div class="bg-white border border-gray-200 rounded-lg p-4 shadow-sm col-span-1 self-start">
  <div class="flex items-center justify-between">
    <h3 class="font-bold">موجودی حساب</h3>
    <div class="bg-green-100 text-green-800 rounded-full w-auto px-3 h-8 flex items-center justify-center">
      <span>${wallet.balance.toLocaleString()}</span>
    </div>
  </div>
</div>


  <!-- جدول تراکنش‌ها -->
  <div class="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden col-span-1 md:col-span-2">
    <div class="px-6 py-4 border-b flex justify-between items-center">
      <h3 class="font-bold">تراکنش ها</h3>
    </div>
    <div class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200" id="reservations">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">شماره تراکنش</th>
            <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">مقدار</th>
            <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">نوع تراکنش</th>
            <th class="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">توضیحات</th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200 max-h-[350px] overflow-y-auto">
          ${wallet.transactions.map((tx, i) => `
              <tr>
                <td class="px-6 py-4 text-center">${i + 1}</td>
                <td class="px-6 py-4 text-center">${tx.amount.toLocaleString()}</td>
                <td class="px-6 py-4 text-center">${transactionTypeMap[tx.transaction_type] || tx.transaction_type}</td>
                <td class="px-6 py-4 text-center">${tx.description}</td>
              </tr>
            `).join("")
  }
        </tbody>
      </table>
    </div>
  </div>

</div>

<script>

</script>
`;
