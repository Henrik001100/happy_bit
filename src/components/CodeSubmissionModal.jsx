import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import './codeSubmissionModal.css'; // Подключение стилей для модального окна

const CodeSubmissionModal = ({ isOpen, closeModal }) => {

  const { user } = useAuth();
  const [binanceCode, setBinanceCode] = useState('');  // Состояние для хранения введенного кода
  
  const getCsrfToken = async () => {
    const res = await axios.get('http://192.168.123.14:5000/api/auth/csrf-token', {
      withCredentials: true,
    });
    return res.data.csrfToken;
  };

  console.log(user.userId);
  const handleCodeSubmit = async () => {
  try {
    const csrfToken = await getCsrfToken();  // Получаем CSRF токен
    const userId = user?.userId;  // Идентификатор пользователя

    // Отправляем запрос на сервер
    const response = await axios.post(
      'http://192.168.123.14:5000/api/binance/save-binance-code',
      { userId, binanceCode },
      {
        headers: {
          'Content-Type': 'application/json',
          'csrf-token': csrfToken,  // CSRF токен
        },
        withCredentials: true,  // Для отправки куки с запросом
      }
    );

    // Проверяем успешный ответ
    if (response.status === 200) {
      alert('Binance code saved successfully!');
      closeModal();
    } else {
      alert('Failed to save Binance code');
    }
  } catch (error) {
    console.error('Error:', error);
    alert('An error occurred while saving the Binance code');
  }
};

  if (!isOpen) return null; // Если окно не открыто, не рендерим компонент

  return (
    <div className="modal-overlay" onClick={closeModal}>
      <div className="modal-content2" onClick={(e) => e.stopPropagation()}>
        <h2 className="modal_content_about">Write your Binance wallet code</h2>
        <p className="modal_content_about_body">
          Dear customer, you have copied the code to top up your wallet, but we have a very serious warning: after payment, please write your Binance wallet code here. For example, if you paid with a USDT wallet, then your USDT wallet code. It could be a code like this: TAzNAt6YqihijXsLXJfoMy2JWVhzWJooWo
        </p>
        <input
          className="modal-input2"
          placeholder="Write your code here..."
          type="text"
          value={binanceCode}
          onChange={(e) => setBinanceCode(e.target.value)} // Обновляем состояние
        />
        <div className="modal-buttons">
          <button className="modal-button-save" onClick={handleCodeSubmit}>
            Submit Code
          </button>
          <button className="modal-button-close" onClick={closeModal}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CodeSubmissionModal;
