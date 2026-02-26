const inquirer = require('inquirer')
const chalk = require('chalk')
const fs = require('fs');
const { get } = require('http');

console.log("bem vindo ao Accounts!")

operation();

function operation() {
  inquirer.prompt([
  {
    type: 'list',
    name: 'action',
    message: 'Oque voce deseja fazer?',
    choices: [ 'criar conta', 'consultar saldo', 'depositar', 'sacar', 'transferencia', 'sair' ]
  },
]).then((answer) => {
   const action = answer.action
   
   if (action === 'criar conta') {
   createAccount();
   }

   else if (action === 'depositar') {
     deposit();
   }

   else if (action === 'sacar') {
     sacar();
   }

   else if (action === 'consultar saldo') {
     checkBalance()
   }

   else if (action === 'transferencia') {
    transferAmount();
   }

   else if (action === 'sair') {
    console.log(chalk.bgBlue.black('obrigado por usar o accounts!'))
    process.exit()
   }

})
.catch((err) => console.log(err))
}

function createAccount() {
  console.log(chalk.bgGreen.black('Parabens por escolher nosso banco!'))
  console.log(chalk.bgGreen.black('defina as opcoes do banco a seguir:'))
  buildAccount();
}

function buildAccount() {
  inquirer.prompt([
    {
      name: 'accountName',
      message: 'digite um nome para a conta:'
    }
  ]).then((answer) => {
    
    const accountName = answer.accountName
     console.info(accountName)
     if (!fs.existsSync('accounts')) {
      fs.mkdirSync('accounts')
     }
     if(fs.existsSync(`accounts/${accountName}.json`)) {
         console.log(chalk.red('essa conta ja existe! tente outro nome'))
         buildAccount()
         return
     }
     const balance = 0;
     fs.writeFileSync(`accounts/${accountName}.json`, `{"balance": ${balance}}`, 
      function(err) {
        console.log(err)
     },
    )
      console.log(chalk.green('conta criada!'))
      operation()
  })
  .catch(err => console.log(err))
}


// DEPOSITO
function deposit() {
  inquirer.prompt([{
    name: 'accountName',
    message: 'Qual o nome da conta?'
  }])
  .then((answer) => {
    const accountName = answer.accountName
    if (!checkAccount(accountName)) {
      return deposit();
    };

    inquirer.prompt([{
      name: 'amount',
      message: 'qual valor voce deseja depositar?'
    }])
.then((answer) => {
  const amount = answer.amount
  addAmount(accountName, amount);
  console.log(chalk.green(`foi depositado o valor de R$${amount}`))
  operation();
})
.catch(err => console.log(err))
  })
  .catch(err => console.log(err))
}

//checar saldo
function checkBalance() {
  inquirer.prompt([{
    name: 'accountName',
    message: 'qual o nome da conta a consultar?'
  }])
  .then((answer) => {
    const accountName = answer.accountName
    if (!checkAccount(accountName)) {
      return checkBalance();
    };
    const accountData = getAccount(accountName)
    console.log(chalk.blue(`o saldo da sua conta é de R$${accountData.balance}`),
  )
  operation()
  })
  .catch(err => console.log(err))
}

//FUNCAO SACAR
function sacar() {
  inquirer.prompt([{
    name: 'accountName',
    message: 'Qual o nome da conta?'
  }])
  .then((answer) => {
    const accountName = answer.accountName
    if (!checkAccount(accountName)) {
      return sacar();
    };

    inquirer.prompt([{
      name: 'amount',
      message: 'qual valor voce deseja sacar?'
    }])
.then((answer) => {
  const amount = answer.amount
  removeAmount(accountName, amount);
  console.log(chalk.green(`foi sacado o valor de R$${amount}`))
     operation()
})
.catch(err => console.log(err))
  })
  .catch(err => console.log(err))
}


// TRANSFERENCIA ENTRE CONTA 
function transferAmount() {
  inquirer.prompt([{
    name: 'accountName',
    message: 'Qual o nome da sua conta?'
  }])
  .then((answer) => {
    const accountName = answer.accountName
    if (!checkAccount(accountName)) {
      return transferAmount();
    };

    inquirer.prompt([{
      name: 'amount',
      message: 'qual valor voce deseja enviar?'
    }])
.then((answer) => {
  
  const amount = answer.amount
  if(!amount) {
    console.log(chalk.bgRed('ocorreu um erro! tente novamente'))
    return transferAmount();
  }
  inquirer.prompt([{
      name: 'accountSend',
      message: 'qual conta você irá enviar o valor?'
    }])
    .then((answer) => {
      const accountSend = answer.accountSend
      if (!checkAccount(accountSend)) {
        return transferAmount();
      }
      passarDinheiro(accountName, amount, accountSend)
      console.log(chalk.green(`foi enviado o valor de R$${amount}`))
      operation()
    })
})
    
.catch(err => console.log(err))
  })
  .catch(err => console.log(err))
}

//CHECAR SE A CONTA EXISTE
function checkAccount(accountName) {
  if (!fs.existsSync(`accounts/${accountName}.json`)) {
    console.log(chalk.bgRed.black('esta conta nao existe, escolha outro nome!'))
    return false

  }
  return true
}


//FUNCAO DE ADICIONAR O SALDO
function addAmount(accountName, amount) {
  const accountData = getAccount(accountName)
  if(!amount) {
    console.log(chalk.bgRed('ocorreu um erro! tente novamente'))
    return
  }
  accountData.balance = parseFloat(amount) + parseFloat(accountData.balance)
  fs.writeFileSync(`accounts/${accountName}.json`,
    JSON.stringify(accountData),
    function (err) {
      console.log(err)
    },
  )
}
//PEGAR A CONTA E TRANSFORMAR EM JSON
function getAccount(accountName) {
   const accountJSON = fs.readFileSync(`accounts/${accountName}.json`, { encoding: 'utf8', flag: 'r'})
   return JSON.parse(accountJSON)
}


function removeAmount(accountName, amount) {
  const accountData = getAccount(accountName)

  if (!amount || accountData.balance < amount) {
    console.log(chalk.bgRed('valor indisponivel na conta!'))
    return false
  }

  accountData.balance = parseFloat(accountData.balance) - parseFloat(amount)
  fs.writeFileSync(`accounts/${accountName}.json`, JSON.stringify(accountData))
  return true
}


function passarDinheiro(accountName, amount, accountSend) {
  const success = removeAmount(accountName, amount)
  if (!success) return operation()
  addAmount(accountSend, amount)
}


//COISAS A ADICIONAR

