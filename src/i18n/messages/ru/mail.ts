import type { Messages } from "@/i18n/messages/en";
import type { Translation } from "@/i18n/translate";

const mail: Translation<Messages["mail"]> = {
  buttonFallback: "Если кнопка не работает, вставьте эту ссылку в браузер:",
  tagline: "Packstork · Вся поездка в одном месте.",
  notConfigured: "Отправка писем ещё не настроена.",
  sendFailed: "Не удалось отправить письмо. Попробуйте снова.",
  verify: {
    subject: "Подтвердите аккаунт Packstork",
    heading: "Подтвердите почту",
    body: "Добро пожаловать в Packstork! Подтвердите {email}, чтобы завершить настройку аккаунта.",
    action: "Подтвердить почту",
    note: "Ссылка действует 24 часа. Если вы не создавали аккаунт, просто проигнорируйте это письмо.",
  },
  existing: {
    subject: "Ваш аккаунт Packstork",
    heading: "У вас уже есть аккаунт",
    google: "Аккаунт {email} входит через Google. Войдите через Google, чтобы вернуться к поездкам.",
    password: "Аккаунт для {email} уже существует. Войдите или сбросьте пароль, если забыли его.",
    signInGoogle: "Войти через Google",
    signIn: "Войти",
    resetPassword: "Сбросить пароль",
    note: "Если вы этого не запрашивали, просто проигнорируйте письмо.",
  },
  reset: {
    subject: "Сброс пароля Packstork",
    heading: "Сброс пароля",
    body: "Мы получили запрос на сброс пароля для {email}. Выберите новый пароль ниже.",
    action: "Сбросить пароль",
    note: "Ссылка действует один час. Если вы этого не запрашивали, проигнорируйте письмо — пароль не изменится.",
  },
};

export default mail;
