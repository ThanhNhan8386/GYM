import Swal from 'sweetalert2';

// Toast configuration
const Toast = Swal.mixin({
  toast: true,
  position: 'top-end',
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  didOpen: (toast) => {
    toast.addEventListener('mouseenter', Swal.stopTimer);
    toast.addEventListener('mouseleave', Swal.resumeTimer);
  }
});

// Success toast
export const showSuccess = (message) => {
  return Toast.fire({
    icon: 'success',
    title: message
  });
};

// Error toast
export const showError = (message) => {
  return Toast.fire({
    icon: 'error',
    title: message
  });
};

// Warning toast
export const showWarning = (message) => {
  return Toast.fire({
    icon: 'warning',
    title: message
  });
};

// Info toast
export const showInfo = (message) => {
  return Toast.fire({
    icon: 'info',
    title: message
  });
};

// Confirmation dialog
export const showConfirm = (title, text, confirmButtonText = 'Xác nhận', cancelButtonText = 'Hủy') => {
  return Swal.fire({
    title: title,
    text: text,
    icon: 'question',
    showCancelButton: true,
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33',
    confirmButtonText: confirmButtonText,
    cancelButtonText: cancelButtonText,
    reverseButtons: true
  });
};

// Loading
export const showLoading = (message = 'Đang xử lý...') => {
  return Swal.fire({
    title: message,
    allowOutsideClick: false,
    allowEscapeKey: false,
    didOpen: () => {
      Swal.showLoading();
    }
  });
};

// Close loading
export const closeLoading = () => {
  Swal.close();
};

// Success with custom HTML
export const showSuccessWithHTML = (title, html) => {
  return Swal.fire({
    icon: 'success',
    title: title,
    html: html,
    confirmButtonText: 'OK'
  });
};

export default {
  showSuccess,
  showError,
  showWarning,
  showInfo,
  showConfirm,
  showLoading,
  closeLoading,
  showSuccessWithHTML
};
