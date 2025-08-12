import { router } from './routes';
import './style.css'
import Swal from 'sweetalert2'
import { isCityValid, isPhoneValid, isProvinceValid, isVerificationCodeValid } from './validation';
import { accountsSendCode, accountsVerifyCode, addCarByCustomer, bookCarwash, editCarwashInfoByCarwash, getCities, registerCarwash, setServices, setWorkingHours , registerProfileApi,superFetch } from './api';
import cookies from 'js-cookie';
import { ACCESS_TOKEN, REFRESH_TOKEN, ROLE } from './constants';
import { getNextGregorianDateForPersianWeekday, isCarwash, isCustomer, isLogin, isNumber, setSearchParam } from './utils.js';
import type { ICarInfo, IReserveInfo } from './types.js';

router.resolve();

export async function onCarwashLogin(e: SubmitEvent) {
  e.preventDefault();
  const form = document.getElementById("carwash-login-form") as HTMLFormElement | null;
  if (!form) return;
  const formData = new FormData(form);
  const phoneValue = formData.get('carwashPhone');
  const phone = typeof phoneValue === 'string' ? phoneValue : '';
  if (phone && isPhoneValid(phone)) {
    sessionStorage.setItem('phone', phone)
    const result = await accountsSendCode(phone, 'carwash','code');
    if (!result.isOk && result.error) return;
    if (!result.isOk && result.data !== undefined && 'non_field_errors' in result.data) {
      Swal.fire({
        title: "خطا",
        text: result.data.non_field_errors.join(" "),
        icon: "error",
        confirmButtonText: "متوجه شدم",
      });
    } else {
      Swal.fire({
        title: "کد تایید ارسال شد",
        text: `کد تایید به شماره ${phone} ارسال شد`,
        icon: "success",
        confirmButtonText: "باشه",
      });
      router.navigate('/carwash/verification')
    }
  } else {
    Swal.fire({
      title: "خطا",
      text: "لطفا شماره موبایل معتبر وارد کنید (مثال: 09123456789)",
      icon: "error",
      confirmButtonText: "متوجه شدم",
    });
  }
}

export async function onUserLogin(e: SubmitEvent) {
  e.preventDefault();
  const form = document.getElementById("user-login-form") as HTMLFormElement | null;
  if (!form) return;

  const formData = new FormData(form);
  const phoneValue = formData.get('userPhone');
  const referralCodeValue = formData.get('referral_code');

  const phone = typeof phoneValue === 'string' ? phoneValue.trim() : '';
  const referralCode = typeof referralCodeValue === 'string' ? referralCodeValue.trim() : '';

  if (phone && isPhoneValid(phone)) {
    sessionStorage.setItem('phone', phone);

    let finalReferralCode = '';

    if (referralCode !== '') {
      try {
        const response = await superFetch<{ referral_code: string }[], null>('wallet/wallet/referral-code-list/', {
          method: 'GET'
        });

        const referralList = response.data || [];

        const isValidReferral = referralList.some(item => item.referral_code === referralCode);

        if (isValidReferral) {
          finalReferralCode = referralCode;
        } else {
          await Swal.fire({
            title: "کد معرف نامعتبر است",
            text: "کدی که وارد کردید در سیستم وجود ندارد. لطفا بررسی کنید.",
            icon: "error",
            confirmButtonText: "متوجه شدم",
          });
          return;
        }
      } catch (err) {
        console.error("Error fetching referral codes:", err);
      }
    }

    const result = await accountsSendCode(phone, 'customer', finalReferralCode);

    if (!result.isOk && result.error) return;

    if (!result.isOk && result.data !== undefined && 'non_field_errors' in result.data) {
      Swal.fire({
        title: "خطا",
        text: result.data.non_field_errors.join(" "),
        icon: "error",
        confirmButtonText: "متوجه شدم",
      });
    } else {
      Swal.fire({
        title: "کد تایید ارسال شد",
        text: `کد تایید به شماره ${phone} ارسال شد`,
        icon: "success",
        confirmButtonText: "باشه",
      });
      router.navigate('user/verification');
    }

  } else {
    Swal.fire({
      title: "خطا",
      text: "لطفا شماره موبایل معتبر وارد کنید (مثال: 09123456789)",
      icon: "error",
      confirmButtonText: "متوجه شدم",
    });
  }
}



export async function onUserVerifyCode() {
  const verificationInput = document.getElementById("verificationCode") as HTMLInputElement | null;
  if (!verificationInput) return;
  const phone = sessionStorage.getItem('phone')
  const code = verificationInput.value;

  if (code && isVerificationCodeValid(code) && phone && isPhoneValid(phone)) {
    const result = await accountsVerifyCode(phone, code)
    if (!result.isOk && result.error) return;
    if (!result.isOk && result.data !== undefined && 'non_field_errors' in result.data) {
      Swal.fire({
        title: "خطا",
        text: result.data.non_field_errors.join(" "),
        icon: "error",
        confirmButtonText: "متوجه شدم",
      });
    } else if (result.isOk && result.data !== undefined && !('non_field_errors' in result.data)) {
      cookies.set(ACCESS_TOKEN, result.data.data.access);
      cookies.set(REFRESH_TOKEN, result.data.data.refresh);
      cookies.set(ROLE, result.data.data.user.role);
      sessionStorage.removeItem('phone');
      router.navigate('/user/add-car');
    }
  } else {
    Swal.fire({
      title: "خطا",
      // text: "لطفا کد تایید ۵ رقمی را کامل وارد کنید",
      text: "لطفاً کد تایید ۶ رقمی را کامل وارد کنید",
      icon: "error",
      confirmButtonText: "متوجه شدم",
    });
  }
}

export async function onCarwashVerifyCode() {
  const verificationInput = document.getElementById("carwashVerificationCode") as HTMLInputElement | null;
  if (!verificationInput) return;
  const phone = sessionStorage.getItem('phone')
  const code = verificationInput.value;
  if (code && isVerificationCodeValid(code) && phone && isPhoneValid(phone)) {
    const result = await accountsVerifyCode(phone, code)
    if (!result.isOk && result.error) return;
    if (!result.isOk && result.data !== undefined && 'non_field_errors' in result.data) {
      Swal.fire({
        title: "خطا",
        text: result.data.non_field_errors.join(" "),
        icon: "error",
        confirmButtonText: "متوجه شدم",
      });
    } else if (result.isOk && result.data !== undefined && !('non_field_errors' in result.data)) {
      cookies.set(ACCESS_TOKEN, result.data.data.access);
      cookies.set(REFRESH_TOKEN, result.data.data.refresh);
      cookies.set(ROLE, result.data.data.user.role);
      sessionStorage.removeItem('phone');
      router.navigate('/carwash/register');
    }
  } else {
    Swal.fire({
      title: "خطا",
      // text: "لطفا کد تایید ۵ رقمی را کامل وارد کنید",
      text: "لطفاً کد تایید ۶ رقمی را کامل وارد کنید",
      icon: "error",
      confirmButtonText: "متوجه شدم",
    });
  }
}

export async function onAddCarByUser() {
  const accessToken = cookies.get(ACCESS_TOKEN);
  if (!isLogin() || isCarwash() || !accessToken) return;
  const carType = document.getElementById("carType") as HTMLSelectElement | null;
  const carModel = document.getElementById("carModel") as HTMLInputElement | null;
  if (!carType || !carModel) return;
  if (carType.value.length > 0 && carModel.value.length > 0) {
    const result = await addCarByCustomer(carModel.value, carType.value);
    if (!result.isOk && result.error) return;
    if (!result.isOk && result.data !== undefined && 'non_field_errors' in result.data) {
      Swal.fire({
        title: "خطا",
        text: result.data.non_field_errors.join(' '),
        icon: "error",
        confirmButtonText: "متوجه شدم",
      });
    } else {
      router.navigate('user/select-carwash');
    }
  } else {
    Swal.fire({
      title: "خطا",
      text: "لطفا نوع و مدل خودرو را وارد کنید",
      icon: "error",
      confirmButtonText: "متوجه شدم",
    });
  }
}

// function onSelectSingleCarwashService() {
//   if (!isLogin() || isCarwash()) return;
//   const selectedServices = document.querySelectorAll(
//     'input[type="checkbox"]:checked',
//   ) as NodeListOf<HTMLInputElement>;
//   if (selectedServices.length > 0) {
//     // router.navigate('/user/payment')
//   } else {
//     Swal.fire({
//       title: "خطا",
//       text: "لطفا حداقل یک خدمت را انتخاب کنید",
//       icon: "error",
//       confirmButtonText: "متوجه شدم",
//     });
//   }
//   const selectedDate =
//     document.getElementById("appointmentDate") as HTMLInputElement | null;
//   const selectedTime = document.querySelector(".time-slot.selected") as HTMLButtonElement | null;
//   if (!selectedDate || !selectedTime) return;
//   if (selectedDate.value && selectedTime.dataset.value) {
//     sessionStorage.setItem('reserve-info', JSON.stringify({ services: Array.from(selectedServices).map((i) => i.id), 'time': selectedTime.dataset.value, 'date': selectedDate.value } as IReserveInfo))
//     router.navigate('/user/payment')
//   } else {
//     Swal.fire({
//       title: "خطا",
//       text: "لطفا تاریخ و زمان مراجعه را انتخاب کنید",
//       icon: "error",
//       confirmButtonText: "متوجه شدم",
//     });
//   }
// }

export async function onUserPayment() {
  if (!isLogin() || isCarwash()) return;
  const accessToken = cookies.get(ACCESS_TOKEN);
  if (!accessToken) return;
  const sessionInfo = sessionStorage.getItem('reserve-info')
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
    const result = await bookCarwash({
    data: {
      car: reservedInfo.info.length > 0 ? reservedInfo.info[0].id : 0,
      carwash: reservedInfo.carwash.id,
      service_ids: reservedInfo.serv.map((s) => s.id),
      time_slot: reservedInfo.times.length > 0 ? reservedInfo.times[0].id : 0,
      payment_method: reservedInfo.payment_method ?? "wallet", // 👈 اضافه شده
    }
  });

  if (!result.isOk && result.error) return;
  if (!result.isOk && result.data !== undefined && 'non_field_errors' in result.data) {
    Swal.fire({
      title: "خطا",
      text: result.data.non_field_errors.join(" "),
      icon: "error",
      confirmButtonText: "متوجه شدم",
    });
  } else if (result.isOk && result.data !== undefined && !('non_field_errors' in result.data)) {
    Swal.fire({
      title: "موفقیت",
      text: `
      نوبت ثبت شد!
 :        کد پیگیری
      ${result.data.tracking_code}
      `,
      icon: "success",
      confirmButtonText: "متوجه شدم",
    });
    sessionStorage.removeItem('reserve-info');
    router.navigate("/user/select-carwash")
  }
}


export async function onRegisterProfile() {
  const firstNameInput = document.getElementById("firstName") as HTMLInputElement | null;
  const lastNameInput = document.getElementById("lastName") as HTMLInputElement | null;
  const nationalCodeInput = document.getElementById("nationalCode") as HTMLInputElement | null;
  const addressInput = document.getElementById("address") as HTMLTextAreaElement | null;
  const phoneNumber = document.getElementById("phoneNumber") as HTMLInputElement | null;
  const nationalCardFileInput = document.getElementById("nationalCardImage") as HTMLInputElement | null;
  const file = nationalCardFileInput?.files?.[0];

  if (!firstNameInput || !lastNameInput || !nationalCodeInput || !addressInput || !phoneNumber || !file) return;

  if (
    firstNameInput.value.trim() &&
    lastNameInput.value.trim() &&
    nationalCodeInput.value.trim() &&
    addressInput.value.trim() &&
    phoneNumber.value.trim()
  ) {
    try {
      const formData = new FormData();
      formData.append("first_name", firstNameInput.value);
      formData.append("last_name", lastNameInput.value);
      formData.append("national_code", nationalCodeInput.value);
      formData.append("phone_landline", phoneNumber.value);
      formData.append("home_address", addressInput.value);
      formData.append("national_card_image", file); // 🔥 اینجا فایل واقعی ارسال میشه

      const result = await registerProfileApi({ data: formData });

      if (result?.isOk) {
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
    } catch (error) {
      Swal.fire({
        title: "خطا",
        text: "ثبت اطلاعات با خطا مواجه شد",
        icon: "error",
        confirmButtonText: "باشه"
      });
    }
  } else {
    Swal.fire({
      title: "خطا",
      text: "لطفا تمام اطلاعات را وارد کنید",
      icon: "error",
      confirmButtonText: "متوجه شدم",
    });
  }
}



export async function onRegisterCarwash() {
  const accessToken = cookies.get(ACCESS_TOKEN);
  if (!isLogin() || isCustomer() || !accessToken) return;

  const nameInput = document.getElementById("carwashName") as HTMLInputElement | null;
  const addressInput = document.getElementById("carwashAddress") as HTMLInputElement | null;
  const phoneInput = document.getElementById("carwashPhoneNumber") as HTMLInputElement | null;
  const licenseInput = document.getElementById("carwashLicense") as HTMLInputElement | null;
  const citiesSelect = document.getElementById("cities") as HTMLSelectElement | null;
  const provincesSelect = document.getElementById("provinces") as HTMLSelectElement | null;

  const profileImage = document.getElementById("profile_picture") as HTMLInputElement | null;
  const licenseImage = document.getElementById("license_image") as HTMLInputElement | null;
  const carwashPhoto = document.getElementById("carwash_photo") as HTMLInputElement | null;
  const optionalImage = document.getElementById("optional_image") as HTMLInputElement | null; // ✅ جدید

  if (!nameInput || !addressInput || !phoneInput || !licenseInput || !citiesSelect || !provincesSelect || !profileImage || !licenseImage || !carwashPhoto) return;

  if (
    nameInput.value && addressInput.value && phoneInput.value && licenseInput.value &&
    isProvinceValid(provincesSelect.value) && isCityValid(citiesSelect.value)
  ) {
    const formData = new FormData();
    formData.append("name", nameInput.value);
    formData.append("address", addressInput.value);
    formData.append("phone_number", phoneInput.value);
    formData.append("license_number", licenseInput.value);
    formData.append("province", provincesSelect.value);
    formData.append("city", citiesSelect.value);

    // 📸 اضافه کردن فایل‌ها
    if (profileImage.files?.[0]) formData.append("profile_image", profileImage.files[0]);
    if (licenseImage.files?.[0]) formData.append("license_image", licenseImage.files[0]);
    if (carwashPhoto.files?.[0]) formData.append("workspace_image", carwashPhoto.files[0]);
    if (optionalImage?.files?.[0]) formData.append("optional_image", optionalImage.files[0]); // ✅ جدید

    const result = await registerCarwash({ formData });

    if (!result.isOk && result.error) return;
    if (!result.isOk && result.data !== undefined && 'non_field_errors' in result.data) {
      Swal.fire({
        title: "خطا",
        text: result.data.non_field_errors.join(' '),
        icon: "error",
        confirmButtonText: "متوجه شدم",
      });
    } else if (result.data !== undefined) {
      router.navigate('/carwash/registerProfile');
    }
  } else {
    Swal.fire({
      title: "خطا",
      text: "لطفا تمام اطلاعات کارواش را وارد کنید",
      icon: "error",
      confirmButtonText: "متوجه شدم",
    });
  }
}




// function onSetWorkingHoursForCarwash() {
//   if (!isLogin() || isCustomer()) return;
//   router.navigate('/carwash/set-services')
// }

// function onSetServiceForCarwash() {
//   if (!isLogin() || isCustomer()) return;
//   const nameInput = document.getElementById("newServiceName") as HTMLInputElement | null;
//   const priceInput = document.getElementById("newServicePrice") as HTMLInputElement | null;
//   const durationInput =
//     document.getElementById("newServiceDuration") as HTMLInputElement | null;
//   if (!nameInput || !priceInput || !durationInput) return;

//   if (nameInput.value && priceInput.value && durationInput.value) {
//     // In a real app, you would add the new service to the list
//     Swal.fire({
//       title: "خطا",
//       text: "خدمت جدید با موفقیت اضافه شد",
//       icon: "error",
//       confirmButtonText: "متوجه شدم",
//     });
//     nameInput.value = ""
//     priceInput.value = ""
//     durationInput.value = ""
//   } else {
//     Swal.fire({
//       title: "خطا",
//       text: "لطفا تمام اطلاعات خدمت را وارد کنید",
//       icon: "error",
//       confirmButtonText: "متوجه شدم",
//     });
//   }
// }

export function setupVerificationCodeInputs(
  containerClass: string,
  hiddenInputId: string,
) {
  const inputs = document.querySelectorAll<HTMLInputElement>(
    `.${containerClass} .verification-code-input`,
  );
  const hiddenInput = document.getElementById(hiddenInputId) as HTMLInputElement | null;
  if (!hiddenInput) return;
  let verificationCode = "";

  inputs.forEach((input, idx) => {
    input.dataset.index = idx.toString(); // Ensure data-index is set

    input.addEventListener("input", function (e: Event) {
      const target = e.target as HTMLInputElement;
      const value = target.value;
      const index = parseInt(target.dataset.index ?? "");

      if (value.length === 1 && /^\d+$/.test(value)) {
        // Move to next input if available
        if (index < inputs.length - 1) {
          inputs[index + 1].focus();
        }

        // Update verification code
        verificationCode = "";
        inputs.forEach((inp) => {
          verificationCode += inp.value || "";
        });

        hiddenInput.value = verificationCode.trim();
      } else if (value.length > 1) {
        // If user pastes code
        const pastedCode = value
          .replace(/\D/g, "")
          .substring(0, 5);
        for (let i = 0; i < pastedCode.length; i++) {
          if (inputs[i]) {
            inputs[i].value = pastedCode[i];
          }
        }

        // Update verification code
        verificationCode = "";
        inputs.forEach((inp) => {
          verificationCode += inp.value || "";
        });

        hiddenInput.value = verificationCode.trim();

        // Focus last input
        if (pastedCode.length === 5) {
          inputs[4].focus();
        } else if (inputs[pastedCode.length]) {
          inputs[pastedCode.length].focus();
        }
      }
    });

    // Handle backspace
    input.addEventListener("keydown", function (this: HTMLInputElement, e: KeyboardEvent) {
      const inputIndex = Number(this.dataset.index);
      const idxx = Number.isNaN(inputIndex) ? idx : inputIndex;
      if (e.key === "Backspace" && !this.value && idx > 0) {
        inputs[idxx - 1].focus();
      }
      // if (
      //   e.key === "Backspace" &&
      //   !this.value &&
      //   index > 0
      // ) {
      //   inputs[index - 1].focus();
      // }
    });
  });
}

// function onSaveCarwashService() {
//   if (!isLogin() || isCustomer()) return;
//   router.navigate('/carwash/dashboard')
// }

export async function onSelectProvince(e: Event) {
  const select = e.target as HTMLSelectElement;
  const value = select.value;
  if (value.length === 0 && !isNumber(value)) return;
  const result = await getCities(parseInt(value))
  if (!result.isOk && result.error) return;
  if (!result.isOk && result.data !== undefined && 'non_field_errors' in result.data) {
    console.log('err', result.data.non_field_errors.join(' '));
  } else if (result.data !== undefined && !('non_field_errors' in result.data)) {
    const citiesSelect = document.getElementById("cities") as HTMLSelectElement | null;
    if (!citiesSelect) return;
    citiesSelect.innerHTML = `
      <option value="">انتخاب شهر</option>
      ${result.data.map((c) => {
      return `
       <option value=${c.id}>${c.name}</option>
        `
    }).join('')}
    `
  }
}

export async function onFilterBookingsByDate(e: Event) {
  const select = e.target as HTMLSelectElement;
  const value = select.value;
  if (value.length === 0) return;
  if (value === 'today' || value === 'thisWeek' || value === 'thisWeek') {
    setSearchParam('date', value)
    window.location.reload();
  } else {
    setSearchParam('date', '')
  }
}

export async function onNameCarwashFilter(e: SubmitEvent) {
  e.preventDefault();
  const form = document.getElementById("searchCarwash") as HTMLFormElement | null;
  if (!form) return;
  const formData = new FormData(form);
  const searchNameInput = formData.get('search-name-input');
  const searchNameValue = typeof searchNameInput === 'string' ? searchNameInput : '';
  setSearchParam('name', searchNameValue)
  window.location.reload();
}

export async function onFilterBySthCarwash(e: SubmitEvent) {
  e.preventDefault();
  const form = document.getElementById("filterByForm") as HTMLFormElement | null;
  if (!form) return;
  // const formData = new FormData(form);
  // const filterByPrice = formData.get('filterByPrice');
  // const searchNameValue = typeof filterByPrice === 'string' ? filterByPrice : '';
}

export async function onSetWorkingHours(e: SubmitEvent) {
  e.preventDefault();
  if (!isLogin()) return;
  const accessToken = cookies.get(ACCESS_TOKEN);
  if (!accessToken) return;
  const form = document.getElementById("setWorkingHoursForm") as HTMLFormElement | null;
  if (!form) return;
  const result: {
    start_datetime: `${string}T${string}`;
    end_datetime: `${string}T${string}`;
  }[] = []
  const formData = new FormData(form);
  for (let i = 1; i <= 7; i++) {
    const day = formData.get(`day-${i}`)
    const startTime = formData.get(`startTime-${i}`);
    const endTime = formData.get(`endTime-${i}`)
    if (!startTime || !endTime || day === null) continue;
    const date = getNextGregorianDateForPersianWeekday(i);
    if (day) {
      result.push({
        start_datetime: `${date}T${startTime}`,
        end_datetime: `${date}T${endTime}`
      })
    }
  }
  const response = await setWorkingHours({ data: result })
  if (!response.isOk && response.error) return;
  if (!response.isOk && response.data !== undefined && 'non_field_errors' in response.data) {
    Swal.fire({
      title: "خطا",
      text: response.data.non_field_errors.join(' '),
      icon: "error",
      confirmButtonText: "متوجه شدم",
    });
  } else if (response.isOk && response.data !== undefined) {
    router.navigate("/carwash/set-services");
  }
}

export async function onSetServicesForm(e: SubmitEvent) {
  e.preventDefault();
  const accessToken = cookies.get(ACCESS_TOKEN);
  if (!accessToken) return;
  const container = document.getElementById("services-container") as HTMLElement | null;
  if (!container) return;
  const children = Array.from(container.children).map((c, index) => {
    const name = c.querySelector(`#serviceNameItem-${index + 1}`) as HTMLLabelElement | null
    const price = c.querySelector(`#servicePriceItem-${index + 1}`) as HTMLParagraphElement | null
    if (!price || !name) return null;
    return { id: index + 1, name: name.innerHTML.trim(), price: parseInt(price.innerHTML.trim()) }
  }).filter((item) => {
    if (item !== null) {
      return {
        name: item.name,
        price: item.price
      }
    }
  }) as { name: string, price: number }[];
  const result = await setServices({ data: children })
  if (!result.isOk && result.error) return;
  if (!result.isOk && result.data !== undefined && 'non_field_errors' in result.data) {
    Swal.fire({
      title: "خطا",
      text: result.data.non_field_errors.join(' '),
      icon: "error",
      confirmButtonText: "متوجه شدم",
    });
  } else if (result.isOk && result.data !== undefined) {
    router.navigate("/carwash/dashboard");
  }
}

export function onAddSingleServiceUI() {
  const form = document.getElementById("addNewServiceForm") as HTMLTableSectionElement | null;
  if (!form) return;
  const name = form.querySelector("#serviceName") as HTMLInputElement | null;
  const price = form.querySelector("#servicePrice") as HTMLInputElement | null;
  if (!price || !name) return;
  if (name.value.length === 0 || price.value.length === 0) {
    Swal.fire({
      title: "خطا",
      text: "لطفاُ تمام اطلاعات را وارد کنید",
      icon: "error",
      confirmButtonText: "متوجه شدم",
    });
    return;
  }

  const container = document.getElementById("services-container") as HTMLElement | null;
  if (!container) return;
  // attach remove events before event added to DOM!
  container.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    const button = target.closest("button[id^='delete-item-']") as HTMLButtonElement | null;
    if (!button) return;

    const idMatch = button.id.match(/delete-item-(\d+)/);
    if (!idMatch) return;

    const itemId = idMatch[1];
    const item = document.getElementById(`service-item-${itemId}`);
    if (item) item.remove();
  });

  let children = Array.from(container.children).map((c, index) => {
    const name = c.querySelector(`#serviceNameItem-${index + 1}`) as HTMLLabelElement | null
    const price = c.querySelector(`#servicePriceItem-${index + 1}`) as HTMLParagraphElement | null
    if (!price || !name) return null;
    return { id: index + 1, name: name.innerHTML.trim(), price: price.innerHTML.trim() }
  }).filter(Boolean) as { id: number, name: string, price: string }[];
  children = [...children, { id: children.length + 1, name: name.value, price: price.value }]

  const result = children.map(({ name, price, id }) => {
    return `
   <div class="bg-white border border-gray-200 rounded-lg p-4" id="service-item-${id}">
     <div class="flex items-center justify-between mb-3">
       <div class="flex items-center">
         <label for="service2" class="mr-2 font-medium" id="serviceNameItem-${id}">
         ${name}
         </label>
       </div>
       <button class="text-red-500 hover:text-red-700" id="delete-item-${id}">
         <i class="fas fa-trash"></i>
       </button>
     </div>
     <div class="flex items-center space-x-4 space-x-reverse">
       <div class="flex-1">
         <label class="block text-gray-700 mb-1">قیمت (تومان)</label>
         <p class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500" id="servicePriceItem-${id}">
        ${price}
         </p>
       </div>
     </div>
   </div>
   `
  }).join("")
  container.innerHTML = result;
  // clear inputs
  name.value = "";
  price.value = "";
}

export async function onCarwashPriceSort(e: Event) {
  const target = e.target as HTMLSelectElement;
  setSearchParam('price_sort', target.value)
  window.location.reload();
}

export async function onSelectTimesServicesByUser(
  carwashId: number,
  carwashName: string,
  carInfo: ICarInfo[]
) {
  const serviceItemsContainer = document.getElementById("serviceItems") as HTMLDivElement | null;
  if (!serviceItemsContainer) return;

  const servicesSelected = Array.from(serviceItemsContainer?.children).map((_, index) => {
    const checkbox = document.getElementById(`serviceItemCheckbox-${index + 1}`) as HTMLInputElement | null;
    if (!checkbox) return null;
    const id = checkbox.dataset.id;
    const price = checkbox.dataset.price;
    const name = checkbox.dataset.name;

    return { id: parseInt(id ?? ""), price: parseInt(price ?? ""), name };
  }).filter(Boolean) as {
    id: number, price: number; name: string;
  }[];

  const timeSlotsSelected: { id: number, startTime: string, date: string }[] = [];
  document.querySelectorAll(".time-slot.selected").forEach((item) => {
    const buttonElement = item as HTMLButtonElement;
    const dataId = buttonElement.dataset.id;
    const startTime = buttonElement.dataset.starttime;
    const date = buttonElement.dataset.date;

    timeSlotsSelected.push({
      id: parseInt(dataId ?? ""),
      startTime: startTime ?? "",
      date: date ?? "",
    });
  });

  // ✳️ گرفتن روش پرداخت
  const paymentSelect = document.getElementById("paymentMethod") as HTMLSelectElement | null;
  const paymentMethod = paymentSelect?.value;

  if (!paymentMethod) {
    Swal.fire({
      icon: "warning",
      title: "لطفاً روش پرداخت را انتخاب کنید",
    });
    return;
  }

  // ✳️ ذخیره در sessionStorage
  sessionStorage.setItem("reserve-info", JSON.stringify({
    carwash: { id: carwashId, name: carwashName },
    serv: servicesSelected,
    times: timeSlotsSelected,
    info: carInfo,
    payment_method: paymentMethod, // 👈 اضافه‌شده
  }));

  router.navigate("/user/payment");
}

export async function onCarwashSettings(e: SubmitEvent) {
  e.preventDefault();
  const accessToken = cookies.get(ACCESS_TOKEN);
  if (!accessToken) return;
  const form = document.getElementById("carwashSettings") as HTMLFormElement | null;
  if (!form) return;
  const formData = new FormData(form);
  const nameValue = formData.get('carwashName');
  const name = typeof nameValue === 'string' ? nameValue : '';
  const phoneValue = formData.get('carwashPhone');
  const phone = typeof phoneValue === 'string' ? phoneValue : '';

  if (name.length > 0 && phone.length > 0) {
    const result = await editCarwashInfoByCarwash({ name, phone_number: phone })
    if (!result.isOk && result.error) return;
    if (!result.isOk && result.data !== undefined && 'non_field_errors' in result.data) {
      Swal.fire({
        title: "خطا",
        text: result.data.non_field_errors.join(" "),
        icon: "error",
        confirmButtonText: "متوجه شدم",
      });
    } else if (result.isOk && result.data !== undefined) {
      Swal.fire({
        title: "موفقیت",
        text: 'تنظیمات تغییر یافت',
        icon: "success",
        confirmButtonText: "متوجه شدم",
      });
    }
  } else {
    Swal.fire({
      title: "خطا",
      text: 'نام و شماره تلفن را وارد کنید',
      icon: "error",
      confirmButtonText: "متوجه شدم",
    });
  }
}


export function onLogout() {
  cookies.remove(ACCESS_TOKEN);
  cookies.remove(REFRESH_TOKEN);
  const role = cookies.get(ROLE);
  if (role === 'customer') {
    cookies.remove(ROLE);
    router.navigate("/user/login")
  } else if (role === 'carwash') {
    cookies.remove(ROLE);
    router.navigate("/carwash/login")
  }
  return;
}

function onDOMLoads() {
}

// Setup verification code inputs for both panels
// document.querySelectorAll(".select-carwash-btn").forEach((btn) => {
//   btn.addEventListener("click", onCarwashSelect)
// });

document.addEventListener("DOMContentLoaded", onDOMLoads);

export const transactionTypeMap: { [key: string]: string } = {
  booking_payment: "پرداخت نوبت",
  invite_bonus: "هدیه دعوت",
  booking_income: "درآمد نوبت",
  manual_recharge: "شارژ دستی",
  withdrawal: "برداشت",
};
