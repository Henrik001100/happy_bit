const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Обработчик запроса на вывод
router.post('/withdraw', async (req, res) => {
    const { userId, address, amount, currency } = req.body;
    // Поскольку валюта фиксирована как USDT, мы можем игнорировать переменную currency
    if (!["USDT", "ETH", "USDC"].includes(currency)) {
      return res.status(400).json({ message: 'Invalid currency.' });
    }
    
    
    try {
      // Находим пользователя в базе данных
      const user = await User.findOne({ _id: userId });
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }
      
      // Проверка наличия достаточного баланса
      if (user.balances[currency] < amount) {
        return res.status(400).json({ message: 'Insufficient funds' });
      }


    // Добавляем запись в историю выводов
    user.withdrawHistory.push({
      address,
      amount,
      currency: currency, // фиксируем валюту
    });

    // Сохраняем изменения
    await user.save();

    return res.status(200).json({ message: 'Withdrawal request submitted successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
