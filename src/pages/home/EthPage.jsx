import React, { useState } from "react";
import UserBottomNavigation from "../../components/UserBottomNavigation";
import CodeSubmissionModal from '../../components/CodeSubmissionModal';
import { useAuth } from "../../context/AuthContext";
import './usdtPage.css'; // Подключаем файл с кастомными стилями


const EthPage = () => {
  const { user } = useAuth();
  const [address, setAddress] = useState("TAzNAt6YqihijXsLXJfoMy2JWVhzWJooWo"); // ETH Address
  const [isCopied, setIsCopied] = useState(false); // Состояние для отслеживания, скопирован ли адрес
  const [isModalOpen, setIsModalOpen] = useState(false); // Стейт для открытия модального окна
  const [modalContent, setModalContent] = useState(address);
  // Функция для копирования адреса в буфер обмена
  const copyAddress = () => {
    console.log("Копирование адреса..."); // Лог для проверки
    if (navigator.clipboard) {
      navigator.clipboard.writeText(address)
        .then(() => {
          console.log("Адрес скопирован!"); // Лог для проверки
          setIsCopied(true);
          setModalContent(address); // Задаем начальный контент в модальном окне
          setIsModalOpen(true); // Открываем модальное окно
          console.log("Модальное окно открыто:", isModalOpen); // Лог состояния модального окна
          setTimeout(() => setIsCopied(false), 2000); // Возвращаем кнопку в исходное состояние через 2 секунды
        })
        .catch((err) => {
          console.error('Ошибка копирования: ', err);
          alert('Ошибка при копировании. Попробуйте еще раз!');
        });
    } else {
      alert('Clipboard API недоступен в вашем браузере. Используйте современный браузер или HTTPS.');
    }
  };
  
    const saveModalContent = () => {
    console.log("Сохранение контента:", modalContent); // Лог для проверки
    setAddress(modalContent); // Сохраняем изменения
    setIsModalOpen(false); // Закрываем модальное окно
  };
  return (
      <div className="deposit-container">
      <div className="deposit-card">
        <h2 className="title">Deposit ETH</h2>

        {/* QR код */}
        <div className="qr-code-container">
          <img
            src="https://s2.coinmarketcap.com/static/img/coins/64x64/1027.png"
            alt="Deposit QR Code"
            className="qr-code"
            />
        </div>

        {/* Адрес для копирования */}
        <div className="address-container">
          <p className="address-text">Scan or Copy the Address:</p>
          <div className="address-wrapper">
            <span className="address">{address}</span>
            <button
              onClick={copyAddress}
              className={`copy-button ${isCopied ? 'copied' : ''}`}
              >
              {isCopied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Подсказки */}
        <div className="hint-container">
          <p className="hint-title">Hint</p>
          <p className="hint-text">
            1. Please select the above-mentioned token system and currency type and transfer the corresponding amount for deposit. Please do not transfer any other irrelevant assets, otherwise they will not be retrieved.
          </p>
          <p className="hint-text">
            2. After you recharge the above address, you need to confirm the entire network node before it can be credited.
          </p>
          <p className="hint-text">
            3. Please make sure that your computer and browser are safe to prevent information from being tampered with or leaked.
          </p>
          <p className="hint-text">
            4. The above deposit address is the official payment address of the platform, please look for the official deposit address of the platform, and the loss of funds caused by incorrect charging shall be borne by yourself.
          </p>
        </div>
      </div>
      <UserBottomNavigation user={{user}}/>
       <CodeSubmissionModal 
        isOpen={isModalOpen}
        closeModal={() => setIsModalOpen(false)}
        content={modalContent}
        setContent={setModalContent}
        saveContent={saveModalContent}
      />
    </div>
  );
};

export default EthPage;
