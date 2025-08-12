import { header, userLoginPage, carwashLoginPage, userVerificationPage, carwashVerificationPage, registerCarwashPage, addCustomer, addCarUserPage, selectCarwashPage, paymentPage, setWorkingHoursPage, setServicesPage, carwashDashboardPage, selectSingleCarwashPage, registerProfilePage, index, cartPage ,carwashCartPage } from './pages';
import { onAddCarByUser, onAddSingleServiceUI, onCarwashLogin, onCarwashPriceSort, onCarwashSettings, onCarwashVerifyCode, onFilterBookingsByDate, onFilterBySthCarwash, onLogout, onNameCarwashFilter, onRegisterCarwash, onSelectProvince, onSelectTimesServicesByUser, onSetServicesForm, onSetWorkingHours, onUserLogin, onUserPayment, onUserVerifyCode, setupVerificationCodeInputs, onRegisterProfile } from './main';
import { getAllBookings, getAllCarwash, getCarwashInfoByCarwash, getProvinces, getSingleCarwashInfo, createGuestBooking, fetchCarwashServices, fetchAvailableTimeslots, getAllBookingsGuest ,getWalletInfo ,getreferralcode} from './api';
import { createExcelFromTable, getSearchParam, isLogin, isNumber, setCarwashStatus, setCustomerStatus } from './utils';
import { ACCESS_TOKEN } from './constants';
import cookies from "js-cookie"
import type { IReserveInfo, IBooking,IBookingGuest } from './types';
import Swal from 'sweetalert2'

import {
  parseISO,
  isToday,
  startOfDay,
  endOfWeek, startOfWeek,
  isWithinInterval,
  startOfMonth,
  endOfMonth
} from 'date-fns-jalali';
import Navigo from 'navigo';

export const router = new Navigo('/');
const app = document.getElementById("app")! ?? document.body;

router.on('/', () => {
  app.innerHTML = `
  ${index}
  `
});

router.on('/user/login', async (match) => {
  if (isLogin()) {
    await setCustomerStatus('/user/login')
  };
  app.innerHTML = `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
    ${header(match, isLogin())}
    <div id="userPanel" class="bg-white rounded-lg shadow-lg p-6 mb-8">
      ${userLoginPage}
    </div>
   </div>
    `;
  document.getElementById("user-login-form")?.addEventListener("submit", onUserLogin);
  document.getElementById("logoutBtn")?.addEventListener("click", onLogout);
});

router.on('/user/verification', async (match) => {
  if (isLogin()) {
    await setCustomerStatus('/user/verification')
  };
  app.innerHTML = `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
    ${header(match, isLogin())}
    <div id="userPanel" class="bg-white rounded-lg shadow-lg p-6 mb-8">
      ${userVerificationPage}
    </div>
    </div>
    `
  document.getElementById("verifyCodeBtn")?.addEventListener("click", onUserVerifyCode)
  setupVerificationCodeInputs(
    "verification-code-container",
    "verificationCode",
  );

  const phoneText = document.getElementById("displayPhone") as HTMLSpanElement | null;
  if (!phoneText) return;
  phoneText.innerHTML = sessionStorage.getItem('phone') ?? "";
  document.getElementById("logoutBtn")?.addEventListener("click", onLogout);
});

router.on('/user/add-car', async (match) => {
  if (isLogin()) {
    await setCustomerStatus('/user/add-car')
  }
  if (!isLogin()) {
    router.navigate('/user/login')
    return;
  }
  app.innerHTML = `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
    ${header(match, isLogin())}
    <div id="userPanel" class="bg-white rounded-lg shadow-lg p-6 mb-8">
      ${addCarUserPage}
    </div>
    </div>
  `
  document.getElementById("addCarBtn")?.addEventListener("click", onAddCarByUser);
  document.getElementById("logoutBtn")?.addEventListener("click", onLogout);
})

// router.on('/user/select-time', (match) => {
//   app.innerHTML = `
//     <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
//     ${header(match)}
//     <div id="userPanel" class="bg-white rounded-lg shadow-lg p-6 mb-8">
//     ${selectTimePage}
//     </div>
//     </div>
//   `
// })

router.on('/user/select-carwash', async (match) => {
  if (!isLogin()) {
    router.navigate('/user/login');
    return;
  };
  if (isLogin()) {
    await setCustomerStatus('/user/login')
  }

  const accessToken = cookies.get(ACCESS_TOKEN);
  if (!accessToken) return;
  const name = getSearchParam('name')
  const priceSort = parseInt(getSearchParam('price_sort') ?? '');

  const result = await getAllCarwash({ name: name, price_sort: priceSort === 0 || priceSort === 1 ? priceSort : undefined })
  if (!result.isOk && result.error) return;
  if (!result.isOk && result.status === 404) {
    app.innerHTML = `
      <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
      <p>کارواشی وجود ندارد</p>
      </div>
    `
  }
  if (!result.isOk && result.data !== undefined && 'non_field_errors' in result.data) {
    app.innerHTML = `
      <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
      <p>مشکلی پیش آمده است</p>
      </div>
    `
  } else if (result.data !== undefined && !('non_field_errors' in result.data)) {
    app.innerHTML = `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
    ${header(match, isLogin())}
    <div id="userPanel" class="bg-white rounded-lg shadow-lg p-6 mb-8">
    ${selectCarwashPage(result.data, name ?? "")}
    </div>
    </div>
  `
    document.getElementById("searchCarwash")?.addEventListener("submit", onNameCarwashFilter)
    document.getElementById("filterByForm")?.addEventListener("submit", onFilterBySthCarwash)
    document.getElementById("filterByPrice")?.addEventListener("change", onCarwashPriceSort);
    document.getElementById("logoutBtn")?.addEventListener("click", onLogout);
  }
});

router.on('/user/select-carwash/:id', async (match) => {
  if (!isLogin()) {
    router.navigate('/user/login');
    return;
  };
  if (isLogin()) {
    await setCustomerStatus('/user/select-carwash/:id')
  }
  const { id } = match?.data as { id?: string };

  if (!id || !isNumber(id)) {
    app.innerHTML = `
     <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
     <p>مشکلی پیش آمده است...</p>
     </div>
     `
    return;
  };
  const accessToken = cookies.get(ACCESS_TOKEN);
  if (!accessToken) return;
  const result = await getSingleCarwashInfo(parseInt(id))
  if (!result.isOk && result.error) {
    app.innerHTML = `
     <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
     <p>مشکلی پیش آمده است...</p>
     </div>
     `;
  }
  else if (!result.isOk && result.data !== undefined && 'non_field_errors' in result.data) {
    app.innerHTML = `
     <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
     <p>مشکلی پیش آمده است...</p>
     </div>
     `
  } else if (result.isOk && result.data !== undefined && !('non_field_errors' in result.data)) {
    app.innerHTML = `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
    ${header(match, isLogin())}
    <div id="userPanel" class="bg-white rounded-lg shadow-lg p-6 mb-8">
    ${selectSingleCarwashPage(result.data)}
    </div>
    </div>
  `;
    const timeSlots = document.querySelectorAll(".time-slot");
    timeSlots.forEach((slot) => {
      slot.addEventListener("click", (e) => {
        timeSlots.forEach((s) =>
          s.classList.remove("selected", "bg-blue-600", "text-white"),
        );
        const target = e.currentTarget as HTMLElement;
        target.classList.add("selected", "bg-blue-600", "text-white");
      });
    });

    // const timeSlots = document.querySelectorAll(".time-slot");
    // timeSlots.forEach((slot) => {
    //   slot.addEventListener("click", (e) => {
    //     const target = e.currentTarget as HTMLElement;
    //     target.classList.toggle("selected");
    //     target.classList.toggle("bg-blue-600");
    //     target.classList.toggle("text-white");
    //   });
    // });

    document.getElementById("selectCarwashServiceBtn")?.addEventListener("click", () => onSelectTimesServicesByUser(parseInt(id), result.data !== undefined && !('non_field_errors' in result.data) ? result.data.carwash.name : '', result.data !== undefined && !('non_field_errors' in result.data) ? result.data.customer_cars : []))
    document.getElementById("logoutBtn")?.addEventListener("click", onLogout);
  }
})

router.on('/user/payment', async (match) => {
  if (!isLogin()) {
    router.navigate('/user/login');
    return;
  };
  if (isLogin()) {
    await setCustomerStatus('/user/payment')
  }

  const sessionInfo = sessionStorage.getItem('reserve-info');
  if (!sessionInfo) {
    router.navigate('/user/select-carwash');
    return;
  }
  let reservedInfo: IReserveInfo | null = null;
  try {
    reservedInfo = JSON.parse(sessionInfo) as IReserveInfo;
  } catch (err) {
    console.log('err', err)
    sessionStorage.removeItem('reserve-info')
    router.navigate('/user/select-carwash');
    return;
  }

  app.innerHTML = `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
    ${header(match, isLogin())}
    <div id="userPanel" class="bg-white rounded-lg shadow-lg p-6 mb-8">
    ${paymentPage(reservedInfo)}
    </div>
    </div>
  `

  document.getElementById("confirmPaymentBtn")?.addEventListener("click", onUserPayment)
  document.getElementById("logoutBtn")?.addEventListener("click", onLogout);
})

// router.on('/user/transaction-result', (match) => {
//   if (!isLogin()) {
//     router.navigate('/user/login');
//     return;
//   };
//   if (isLogin() && isCarwash()) {
//     router.navigate("/carwash/dashboard");
//     return;
//   }
//   app.innerHTML = `
//     <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
//     ${header(match)}
//     <div id="userPanel" class="bg-white rounded-lg shadow-lg p-6 mb-8">
//     ${transactionResultPage}
//     </div>
//     </div>
//   `
// })

router.on('/carwash/login', async (match) => {
  if (isLogin()) {
    await setCarwashStatus('/carwash/login');
  };
  app.innerHTML = `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
    ${header(match, isLogin())}
    <div id="carwashPanel" class="bg-white rounded-lg shadow-lg p-6 mb-8">
    ${carwashLoginPage}
    </div>
   </div>
    `;
  document.getElementById("carwash-login-form")?.addEventListener("submit", onCarwashLogin);
  document.getElementById("logoutBtn")?.addEventListener("click", onLogout);
});

router.on('/carwash/verification', async (match) => {
  if (isLogin()) {
    await setCarwashStatus('/carwash/verification');
  };
  app.innerHTML = `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
    ${header(match, isLogin())}
    <div id="carwashPanel" class="bg-white rounded-lg shadow-lg p-6 mb-8">
    ${carwashVerificationPage}
    </div>
    </div>
  `
  setupVerificationCodeInputs(
    "verification-code-container",
    "carwashVerificationCode",
  );
  document.getElementById("verifyCarwashCodeBtn")?.addEventListener("click", onCarwashVerifyCode);
  const phoneText = document.getElementById("displayCarwashPhone") as HTMLSpanElement | null;
  if (!phoneText) return;
  phoneText.innerHTML = sessionStorage.getItem('phone') ?? "";
  document.getElementById("logoutBtn")?.addEventListener("click", onLogout);
})


router.on('/carwash/register', async (match) => {
  if (!isLogin()) {
    router.navigate("/carwash/login");
    return;
  }

  await setCarwashStatus('/carwash/register');

  const result = await getProvinces();
  if (!result.isOk) return;

  if (result.data !== undefined && 'non_field_errors' in result.data) {
    app.innerHTML = `
      <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
        <p>مشکلی پیش آمده است</p>
      </div>
    `;
    return; // 🚨 خیلی مهم! تا ادامه اجرا نشه
  }

  // ✅ حالا تو حالت موفقیت‌آمیز HTML رو لود کن
  app.innerHTML = `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
      ${header(match, isLogin())}
      <div id="carwashPanel" class="bg-white rounded-lg shadow-lg p-6 mb-8">
        ${registerCarwashPage(result.data!)}
      </div>
    </div>
  `;
  document.getElementById("registerCarwashBtn")?.addEventListener("click", onRegisterCarwash);
  document.getElementById('provinces')?.addEventListener("change", onSelectProvince)
  document.getElementById("logoutBtn")?.addEventListener("click", onLogout);


})





// new
router.on('/carwash/registerProfile', async (match) => {
  if (!isLogin()) {
    router.navigate("/carwash/login");
    return;
  }
  // await setCarwashStatus('/carwash/registerProfile');

  app.innerHTML = `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
    ${header(match, isLogin())}
    <div id="carwashPanel" class="bg-white rounded-lg shadow-lg p-6 mb-8">
    ${registerProfilePage()}
    </div>
    </div>
  `

  document.getElementById("onRegisterProfile")?.addEventListener("click", onRegisterProfile);
  document.getElementById('provinces')?.addEventListener("change", onSelectProvince)
  document.getElementById("logoutBtn")?.addEventListener("click", onLogout);

});





router.on('/carwash/set-working-hours', async (match) => {
  if (!isLogin()) {
    router.navigate("/carwash/login");
    return;
  }
  if (isLogin()) {
    await setCarwashStatus('/carwash/set-working-hours');
  };
  app.innerHTML = `
   <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
   ${header(match, isLogin())}
   <div id="carwashPanel" class="bg-white rounded-lg shadow-lg p-6 mb-8">
   ${setWorkingHoursPage}
   </div>
   </div>
  `
  document.getElementById("setWorkingHoursForm")?.addEventListener("submit", onSetWorkingHours)
  document.getElementById("logoutBtn")?.addEventListener("click", onLogout);
});

router.on('/carwash/set-services', async (match) => {
  if (!isLogin()) {
    router.navigate("/carwash/login");
    return;
  }
  if (isLogin()) {
    await setCarwashStatus('/carwash/set-services');
  };
  app.innerHTML = `
   <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
   ${header(match, isLogin())}
   <div id="carwashPanel" class="bg-white rounded-lg shadow-lg p-6 mb-8">
   ${setServicesPage}
   </div>
   </div>
  `
  document.getElementById("addNewServiceBtn")?.addEventListener('click', onAddSingleServiceUI)
  document.getElementById("setServicesForm")?.addEventListener("submit", onSetServicesForm)
  document.getElementById("logoutBtn")?.addEventListener("click", onLogout);
});

router.on('/carwash/dashboard', async (match) => {
  if (!isLogin()) {
    router.navigate("/carwash/login");
    return;
  }
  if (isLogin()) {
    await setCarwashStatus('/carwash/dashboard');
  };
  const accessToken = cookies.get(ACCESS_TOKEN);
  if (!accessToken) return;

  const res = await getCarwashInfoByCarwash()
  if (!res.isOk && res.error) return;
  if (!res.isOk && res.data !== undefined && 'non_field_errors' in res.data) {
    app.innerHTML = `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
      <p>مشکلی پیش آمده است</p>
    </div>
  `
    return;
  } else if (res.isOk && res.data !== undefined && !('non_field_errors' in res.data)) {
    const response = await getAllBookings()
    const response2 = await getAllBookingsGuest()
    if (!response2.isOk && response2.error) return;

    let allBookingsGuest: IBookingGuest[] = [];
    if (response2.isOk && Array.isArray(response2.data)) {
      allBookingsGuest = response2.data;
    }

    if (!response.isOk && response.error) return;
    if (!response.isOk && response.data !== undefined && 'non_field_errors' in response.data) {
      app.innerHTML = `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
      <p>مشکلی پیش آمده است</p>
    </div>
  `
    } else if (response.isOk && response.data !== undefined && !('non_field_errors' in response.data)) {
      const todayStart = startOfDay(new Date());
      const { lastBookings, todayBookings } = response.data.reduce((acc: { lastBookings: IBooking[], todayBookings: IBooking[] }, current) => {
        const bookingStartTime = parseISO(current.time_slot.start_time);
        const bookingDate = startOfDay(bookingStartTime);
        if (isToday(bookingDate)) {
          acc.todayBookings.push(current);
        }
        else if (bookingDate.getTime() < todayStart.getTime()) {
          acc.lastBookings.push(current);
        }
        return acc;
      }, { lastBookings: [], todayBookings: [] })

      const dateFilter = getSearchParam('date');
      let result: IBooking[] = []
      if (!dateFilter) {
        result = response.data;
      }
      else if (dateFilter === 'today') {
        result = todayBookings;
      } else if (dateFilter === 'thisWeek') {
        const now = new Date();
        const weekStart = startOfWeek(now);
        const weekEnd = endOfWeek(now);
        result = response.data.reduce((acc: IBooking[], curr) => {
          const bookingStartTime = parseISO(curr.time_slot.start_time);
          if (isWithinInterval(bookingStartTime, { start: weekStart, end: weekEnd })) {
            acc.push(curr);
          }
          return acc;
        }, [])
      } else if (dateFilter === 'thisMonth') {
        const now = new Date();
        const monthStart = startOfMonth(now);
        const monthEnd = endOfMonth(now);
        result = response.data.reduce((acc: IBooking[], curr) => {
          const bookingStartTime = parseISO(curr.time_slot.start_time);
          if (isWithinInterval(bookingStartTime, { start: monthStart, end: monthEnd })) {
            acc.push(curr);
          }
          return acc;
        }, [])

      } else {
        result = response.data;
      }

      app.innerHTML = `
   <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
   ${header(match, isLogin())}
   <div id="carwashPanel" class="bg-white rounded-lg shadow-lg p-6 mb-8">
   ${carwashDashboardPage(result, lastBookings, todayBookings, res.data, allBookingsGuest, match, isLogin())}

   </div>
   </div>
  `
    }
  }

  document.getElementById("filterBookingsByDate")?.addEventListener("change", onFilterBookingsByDate);
  document.getElementById("excelBtn")?.addEventListener("click", () => createExcelFromTable(document.getElementById("reservations")))
  document.getElementById("carwashSettings")?.addEventListener("submit", onCarwashSettings);
  document.getElementById("logoutBtn")?.addEventListener("click", onLogout);
})

router.notFound(() => {
  app.innerHTML = "صفحه مورد نظر یافت نشد!"
  document.getElementById("logoutBtn")?.addEventListener("click", onLogout);
});

///new

// router.on('/carwash/addCustomer', async (match) => {
//   if (isLogin()) {
//     await setCarwashStatus('/carwash/addCustomer');
//   }
//   // const result = await  createGuestBooking(); 
//   const result = await createGuestBooking({
//     data: {
//       customer_name: 'علی رضایی',
//       customer_phone: '09121234567',
//       car_model: 'پراید مشکی',
//       time_slot: 12,
//       service_ids: [1, 2] // آیدی‌های سرویس‌هایی که انتخاب شدن
//     }


//   });


//   app.innerHTML = `
//     <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
//       ${header(match, isLogin())}

//       <div id="carwashAddCustomerPage" class="bg-white rounded-lg shadow-lg p-6 mb-8">
//         ${addCustomer(result.data)}
//       </div>   
//     </div>
//   `;

// });

//neww




router.on('/carwash/addCustomer', async (match) => {
  if (isLogin()) {
    await setCarwashStatus('/carwash/addCustomer');
  }

  const [servicesResult, timeslotsResult] = await Promise.all([
    fetchCarwashServices(),         // فقط services رو میاره
    fetchAvailableTimeslots()      // این تابع رو خودمون الان می‌سازیم
  ]);

  if (!servicesResult.isOk || !timeslotsResult.isOk) {
    console.error('خطا در دریافت داده‌ها:', {
      servicesResult,
      timeslotsResult
    });
    return;
  }

  app.innerHTML = `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
      ${header(match, isLogin())}
      <div id="carwashAddCustomerPage" class="bg-white rounded-lg shadow-lg p-6 mb-8">
       ${addCustomer({
    services: servicesResult.data || [],
    available_timeslots: timeslotsResult.data || []
  })}

      </div>
    </div>
  `;


  const timeSlots = document.querySelectorAll(".time-slot");
  timeSlots.forEach((slot) => {
    slot.addEventListener("click", (e) => {
      timeSlots.forEach((s) =>
        s.classList.remove("selected", "bg-blue-600", "text-white"),
      );
      const target = e.currentTarget as HTMLElement;
      target.classList.add("selected", "bg-blue-600", "text-white");
    });
  });
  document.getElementById('addCustomerBtn')?.addEventListener('click', async () => {
    const nameInput = document.getElementById('carwashName') as HTMLInputElement;
    const phoneInput = document.getElementById('carwashPhoneNumber') as HTMLInputElement;
    const carModelInput = document.getElementById('carModel') as HTMLInputElement; // id رو چک کن
    const timeSlotBtn = document.querySelector('.time-slot.selected') as HTMLButtonElement;

    const selectedServices: number[] = [];
    document.querySelectorAll<HTMLInputElement>('input[type="checkbox"]:checked').forEach(checkbox => {
      const serviceId = checkbox.getAttribute('data-id');
      if (serviceId) selectedServices.push(parseInt(serviceId));
    });

    const payload = {
      customer_name: nameInput?.value,
      customer_phone: phoneInput?.value,
      car_model: carModelInput?.value,
      time_slot: parseInt(timeSlotBtn?.getAttribute('data-id') || '0'),
      service_ids: selectedServices,
    };

    console.log('📦 payload', payload);

    const result = await createGuestBooking({ data: payload });

    if (result.isOk) {
      Swal.fire({
        title: "موفقیت",
        text: "اطلاعات پروفایل با موفقیت ثبت شد.",
        icon: "success",
        confirmButtonText: "ادامه",
      }).then(() => {
        router.navigate("/carwash/set-working-hours");
      });
    } else {
      Swal.fire({
        title: "خطا",
        text: "ثبت اطلاعات موفق نبود.",
        icon: "error",
        confirmButtonText: "باشه"
      });
    }
  });

});


router.on('/user/cart', async (match) => {
  if (!isLogin()) {
    router.navigate("/user/login");
    return;
  }

  const walletRes = await getWalletInfo();
  if (!walletRes.isOk || !walletRes.data) {
    app.innerHTML = `<p>مشکلی در دریافت اطلاعات کیف پول پیش آمده</p>`;
    return;
  }
    const referral = await getreferralcode();
  if (!referral.isOk || !referral.data) {
    app.innerHTML = `<p>مشکلی در دریافت اطلاعات کیف پول پیش آمده</p>`;
    return;
  }


  app.innerHTML = `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
      ${header(match, isLogin())}
      <div id="cartPage" class="bg-white rounded-lg shadow-lg p-6 mb-8">
        ${cartPage(walletRes.data, referral.data)}
      </div>
    </div>
  `;

  document.getElementById('provinces')?.addEventListener("change", onSelectProvince);
  document.getElementById("logoutBtn")?.addEventListener("click", onLogout);
});



router.on('/carwash/cart', async (match) => {
  if (!isLogin()) {
    router.navigate("/user/login");
    return;
  }

  const walletRes = await getWalletInfo();
  if (!walletRes.isOk || !walletRes.data) {
    app.innerHTML = `<p>مشکلی در دریافت اطلاعات کیف پول پیش آمده</p>`;
    return;
  }

  const wallet = walletRes.data;

  app.innerHTML = `
    <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-6 max-w-7xl">
      ${header(match, isLogin())}
      <div id="cartPage" class="bg-white rounded-lg shadow-lg p-6 mb-8">
        ${carwashCartPage(wallet)}
      </div>
    </div>
  `;

  document.getElementById('provinces')?.addEventListener("change", onSelectProvince)
  document.getElementById("logoutBtn")?.addEventListener("click", onLogout);
});
