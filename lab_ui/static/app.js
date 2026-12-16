const output = document.querySelector('#output');
const target = document.querySelector('#target');
const command = document.querySelector('#command');
const prompt = document.querySelector('#prompt');
const result = document.querySelector('#result');
const targetState = document.querySelector('#target-state');
let terminalSocket;
const decoder = new TextDecoder();
//const ansiUp = new AnsiUp();

const commandHelp = window.commandHelp || [];

let processData = {};

const hamburgerButton = document.querySelector('.hamburger-menu');
const menu = document.querySelector('.menu');

hamburgerButton.addEventListener('click', () => {
  const isExpandeds =
    hamburgerButton.getAttribute('aria-expanded') === 'true';

  hamburgerButton.setAttribute(
    'aria-expanded',
    !isExpandeds
  );

  hamburgerButton.classList.toggle('is-active');
  menu.classList.toggle('is-active');
});


async function loadProcesses() {
  try {
    const response = await fetch("./static/processes.json");

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    const data = await response.json();

    const screens = {
      situation: ".situation-screen",
      survey: ".survey-screen",
      fix: ".fix-screen",
      check: ".check-screen"
    };

    for (const [key, selector] of Object.entries(screens)) {
      const screen = document.querySelector(selector);
      const process = data[key];

      if (!screen || !process) continue;

      screen.querySelector(".process-purpose").textContent =
        process.purpose;

      const tasks = screen.querySelector(".process-tasks");
      tasks.replaceChildren();

      process.tasks.forEach(task => {
        const li = document.createElement("li");
        li.textContent = task;
        tasks.appendChild(li);
      });

      screen.querySelector(".next-title").textContent =
        process.next.title;

      /*screen.querySelector(".next-description").textContent =
        process.next.description;*/

      const description = screen.querySelector(".next-description");
      description.replaceChildren();

      process.next.description.forEach(text => {
        const p = document.createElement("p");
        p.textContent = text;
        description.appendChild(p);
      });
    }

  } catch (error) {
    console.error("説明データの読み込みに失敗しました:", error);
  }
}


/*function showProcess(key) {
    const data = processData[key];

    document.getElementById('process-title').textContent =
        data.title;

    document.getElementById('process-purpose').textContent =
        data.purpose;

    const tasks = document.getElementById('process-tasks');
    tasks.replaceChildren();

    data.tasks.forEach(task => {
        const li = document.createElement('li');
        li.textContent = task;
        tasks.appendChild(li);
    });

    // 次の段階へのつながり
    const nextArea = document.getElementById('process-next');

    if (data.next) {
        document.getElementById('next-title').textContent =
            data.next.title;

        const description =
            document.getElementById('next-description');

        description.replaceChildren();

        data.next.description.forEach(item => {
            const p = document.createElement('p');
            p.textContent = item;
            description.appendChild(p);
        });

        nextArea.style.display = 'block';
    } else {
        nextArea.style.display = 'none';
    }
}*/

// 進捗状況を取得
async function loadProgress() {
    try {
        const response = await fetch("/api/progress");

        if (!response.ok) {
            throw new Error("進捗状況の取得に失敗しました");
        }

        return await response.json();

    } catch (error) {
        console.error(error);

        return {
            situation: true,
            survey: false,
            fix: false,
            check: false
        };
    }
}


// 進捗状況を保存
async function saveProgress(progress) {
    try {
        const response = await fetch("/api/progress", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(progress)
        });

        if (!response.ok) {
            throw new Error("進捗状況の保存に失敗しました");
        }

    } catch (error) {
        console.error(error);
    }
}

async function getProgress() {
    const response = await fetch("/api/progress");

    if (!response.ok) {
        throw new Error("進捗状況の取得に失敗しました");
    }

    return await response.json();
}

function showCommandHelp(item) {
  //document.querySelector('#command-title').textContent = item.title;
  const helpContent = document.querySelector('#help-popup-content');
  helpContent.replaceChildren();
  const commandCode = document.createElement('code');
  commandCode.textContent = item.command;
  const description = document.createElement('p');
  //description.textContent = item.description;
  description.innerHTML = item.description;

  helpContent.append(commandCode, description);
  document.getElementById("help-popup").classList.add("show");
}


document.getElementById("help-close").addEventListener("click", () => {
  document.getElementById("help-popup").classList.remove("show");
});


function setupQuickCommands() {
  //const quickCommands = document.querySelector('.quick-commands');
  //const linuxCommands = document.querySelector('#linux-commands');
  //const routerCommands = document.querySelector('#router-commands');
  const situationCommands = document.querySelector('#situation');
  const surveyCommands = document.querySelector('#survey');
  const fixCommands = document.querySelector('#fix');
  const checkCommands = document.querySelector('#check');

  //linuxCommands.replaceChildren();
  //routerCommands.replaceChildren();
  situationCommands.replaceChildren();
  surveyCommands.replaceChildren();
  fixCommands.replaceChildren();
  checkCommands.replaceChildren();

  commandHelp.forEach(item => {
   const createButton = () => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = item.label;

    button.addEventListener('click', () => {
      showCommandHelp(item);
      command.value = item.command;
      command.focus();
    });
    return button;
   };

    //quickCommands.append(button);
    if (item.type?.includes('situation')) {
      situationCommands.appendChild(createButton());
    }

    if (item.type?.includes('survey')) {
      surveyCommands.appendChild(createButton());
    }

    if (item.type?.includes('fix')) {
      fixCommands.appendChild(createButton());
    }

    if (item.type?.includes('check')) {
      checkCommands.appendChild(createButton());
    }
  });

  //if (commandHelp[0]) showCommandHelp(commandHelp[0]);
}

/*function setupScreenSwitch() {
  /*const situationButton = document.getElementById("process-situation");
  const surveyButton = document.getElementById("process-survey");
  const fixButton = document.getElementById("process-fix");
  const checkButton = document.getElementById("process-check");

  const situationScreen = document.querySelector("situation-screen");
  const surveyScreen = document.querySelector("survey-screen");
  const fixScreen = document.querySelector("fix-screen");
  const checkScreen = document.querySelector("check-screen");
  
  
  const buttons = [
    document.getElementById("process-situation"),
    document.getElementById("process-survey"),
    document.getElementById("process-fix"),
    document.getElementById("process-check")
  ];
  const screens = [
    document.querySelector(".situation-screen"),
    document.querySelector(".survey-screen"),
    document.querySelector(".fix-screen"),
    document.querySelector(".check-screen")
  ];

  buttons.forEach((button,index) => {
    button.addEventListener("click", () => {

      buttons.forEach(btn => btn.classList.remove("active"));
      button.classList.add("active");

      screens.forEach(screen => {
        screen.style.display = "none";
      });

      screens[index].style.display = "block";
    });
  });
  buttons[0].classList.add("active");
  screens.forEach((screen,index) => {
    screen.style.display = index === 0 ? "block" : "none";
  });
 } */
 
  /* situationButton.addEventListener("click", () => {
   situationButton.classList.add("active");
   surveyButton.classList.remove("active");
   fixButton.classList.remove("active");
   checkButton.classList.remove("active");
  });

  surveyButton.addEventListener("click", () => {
   situationButton.classList.remove("active");
   surveyButton.classList.add("active");
   fixButton.classList.remove("active");
   checkButton.classList.remove("active");
  });

  fixButton.addEventListener("click", () => {
   situationButton.classList.remove("active");
   surveyButton.classList.remove("active");
   fixButton.classList.add("active");
   checkButton.classList.remove("active");
  });

  checkButton.addEventListener("click", () => {
   situationButton.classList.remove("active");
   surveyButton.classList.remove("active");
   fixButton.classList.remove("active");
   checkButton.classList.add("active");
  });
 } */

async function loadProcessQuestions() {
  try {
    const response = await fetch("./static/process_questions.json");

    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`);
    }

    return await response.json();

  } catch (error) {
    console.error("設問データの読み込みに失敗しました:", error);
    return null;
  }
}

function setupScreenSwitch(transitionQuestions, savedProgress) {
  const processKeys = ["situation", "survey", "fix", "check"];

  const buttons = [
    document.getElementById("process-situation"),
    document.getElementById("process-survey"),
    document.getElementById("process-fix"),
    document.getElementById("process-check")
  ];

  const screens = [
    document.querySelector(".situation-screen"),
    document.querySelector(".survey-screen"),
    document.querySelector(".fix-screen"),
    document.querySelector(".check-screen")
  ];

  const transitions = {
    situation: {
      key: "situation_to_survey",
      next: "survey"
    },
    survey: {
      key: "survey_to_fix",
      next: "fix"
    },
    fix: {
      key: "fix_to_check",
      next: "check"
    }
  };

  
  // 解放済みプロセスを管理
  /*const enabled = {
    situation: true,
    survey: false,
    fix: false,
    check: false
  };*/

  const enabled = savedProgress;

  /*const savedEnabled = JSON.parse(localStorage.getItem("enabledProcesses"));

  const enabled = savedEnabled || {
    situation: true,
    survey: false,
    fix: false,
    check: false
  };

  function saveProgress() {
    localStorage.setItem(
      "enabledProcesses",
      JSON.stringify(enabled)
    );
  }

  function resetExercise() {

    // 進捗を初期状態に戻す
    enabled.situation = true;
    enabled.survey = false;
    enabled.fix = false;
    enabled.check = false;

    // 保存データを削除
    localStorage.removeItem("enabledProcesses");

    // プロセスボタンの有効・無効を更新
    buttons.forEach((button, index) => {
      const key = processKeys[index];
      button.disabled = !enabled[key];
    });

    // 設問画面を閉じる
    popup.classList.remove("show");

    // 移行情報を初期化
    currentTransition = null;

    // 現状把握の画面に戻る
    showProcess("situation");
  }

  const resetButton = document.getElementById("reset-button");

  resetButton.addEventListener("click", () => {
    const result = confirm("演習の進捗をリセットしますか？");

    if (result) {
      resetExercise();
    }
  });*/

  const popup = document.getElementById("process-transition-popup");
  const questionArea = document.getElementById("transition-questions");
  const submitButton = document.getElementById("transition-submit");
  const closeButton = document.getElementById("transition-close");
  const feedback = document.getElementById("transition-feedback");

  let currentTransition = null;
  let currentQuestionData = null;

  // 指定したプロセスの画面を表示
  function showProcess(key) {
    const index = processKeys.indexOf(key);

    if (index === -1 || !enabled[key]) return;

    buttons.forEach((button, i) => {
      button.classList.toggle("active", i === index);
    });

    screens.forEach((screen, i) => {
      screen.style.display = i === index ? "block" : "none";
    });
    currentTransition = transitions[key] || null;
  }

  // 次のプロセスへ進むボタンを作成
  /*function createTransitionButton(key, screen) {
    const transition = transitions[key];

    if (!transition) return;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "次のプロセスへ進む";
    button.classList.add("transition-button");

    button.addEventListener("click", () => {
      console.log("移行ボタンが押されました:", transition.key);
      currentTransition = transition;
      showTransitionQuestions(transition.key);
    });

    screen.appendChild(button);
  }*/

  function setupTransitionButton() {
    const transitionButton = document.getElementById("transition-button");

    transitionButton.addEventListener("click", () => {
      if (!currentTransition) return;

      console.log("移行ボタンが押されました:", currentTransition.key);
      //currentTransition = transition;
      showTransitionQuestions(currentTransition.key);
    });
  }

  setupTransitionButton();

  // 設問を表示
  async function showTransitionQuestions(transitionKey) {
    const data = transitionQuestions?.[transitionKey];
    /*console.log("transitionKey:", transitionKey);
    console.log("設問データ:", data);
    console.log("question3:", data?.question3);*/

    if (!data) {
      console.error("設問データが見つかりません:", transitionKey);
      return;
    }

    // 共通設問を取得
    currentQuestionData = { ...data };

    // 原因調査から原因修正へ進む場合のみ、障害情報を取得
    if (transitionKey === "survey_to_fix") {
        try {
            const faultData = await getCurrentFault();
            const fault = faultData.fault;
            const ranNum = String(faultData.ran_num);

            // 障害に応じたquestion3を取得
            currentQuestionData.question3 =
                data.question3?.[fault]?.[ranNum];

            // 障害に応じたquestion4を取得
            currentQuestionData.question4 =
                data.question4?.[fault]?.[ranNum];

        } catch (error) {
            console.error("障害情報取得エラー:", error);
            feedback.textContent =
                "障害情報の取得に失敗しました。";
            return;
        }
    }

    questionArea.replaceChildren();
    feedback.textContent = "";

    ["question1", "question2","question3","question4"].forEach(questionKey => {
      //const question = data[questionKey];
      const question = currentQuestionData[questionKey];
      // 設問が存在しない場合は判定をスキップ
      if (!question) return;

      const section = document.createElement("div");
      section.classList.add("transition-question");

      const heading = document.createElement("h4");
      heading.textContent = question.text;
      section.appendChild(heading);

      question.choices.forEach(choice => {
        const label = document.createElement("label");
        label.classList.add("transition-choice");

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = questionKey;
        radio.value = choice.id;

        const text = document.createElement("span");
        text.textContent = " " + choice.text;

        label.append(radio, text);
        section.appendChild(label);
      });

      const explanation = document.createElement("p");
      explanation.classList.add("transition-explanation");
      explanation.dataset.question = questionKey;
      section.appendChild(explanation);

      questionArea.appendChild(section);
    });

    popup.classList.add("show");
  }

  async function getCurrentFault() {
    const response = await fetch("/api/current-fault");

    if (!response.ok) {
        throw new Error("障害情報の取得に失敗しました");
    }

    return await response.json();
  }

  async function checkFixBeforeTransition() {

    const response = await fetch("/api/check-fix", {
        method: "POST"
    });

    if (!response.ok) {
        throw new Error("設定確認APIの呼び出しに失敗しました");
    }

    const result = await response.json();

    return result.success;
  }

  // 回答を判定
  async function checkTransitionAnswers() {
    if (!currentTransition || !currentQuestionData) return;

    //const data = transitionQuestions[currentTransition.key];
    const data = currentQuestionData;

    let allCorrect = true;
    let unanswered = false;

    ["question1", "question2", "question3", "question4"].forEach(questionKey => {
      const question = data[questionKey];

      // 設問が存在しない場合は判定をスキップ
      if (!question) return;

      const selected = questionArea.querySelector(
        `input[name="${questionKey}"]:checked`
      );

      const explanation = questionArea.querySelector(
        `.transition-explanation[data-question="${questionKey}"]`
      );

      explanation.textContent = "";

      if (!selected) {
        allCorrect = false;
        unanswered = true;
        explanation.textContent = "選択肢を選んでください。";
        return;
      }

      if (selected.value !== question.answer) {
        allCorrect = false;
        explanation.textContent = question.explanation;
      }
    });

    if (unanswered) {
      feedback.textContent = "すべての設問に回答してください。";
      return;
    }

    if (!allCorrect) {
      feedback.textContent = "正しく理解できているか、もう一度確認してください。";
      return;
    }

    // 次のプロセスを取得
    const nextKey = currentTransition.next;

    // 現状把握から原因の調査へ進む場合、pingの実行を確認
    if (currentTransition.key === "situation_to_survey") {
      try {
        const canProceed = await checkSituationBeforeTransition();

        if (!canProceed) {
            feedback.textContent = "client1からpingを実行してください。";
            return;
        }
      } catch (error) {
        console.error("現状把握の確認エラー:", error);
        feedback.textContent = "pingの実行状況の確認に失敗しました。";
        return;
      }
  }

    // 原因の修正から復旧確認へ進む場合のみ設定を比較
    if (currentTransition.key === "fix_to_check") {
      try {
        const canProceed = await checkFixBeforeTransition();

        if (!canProceed) {
          feedback.textContent = "設定が正しく修正されていません。設定内容を再確認してください。";
          return;
        }
      } catch (error) {
        console.error("設定確認エラー:", error);
        feedback.textContent = "設定の確認に失敗しました。もう一度お試しください。";
        return;
      } 
    }

    enabled[nextKey] = true;
    //saveProgress();
    await saveProgress(enabled);

    const nextIndex = processKeys.indexOf(nextKey);
    buttons[nextIndex].disabled = false;

    // 設問画面を閉じ、次のプロセスを表示
    popup.classList.remove("show");
    currentTransition = null;

    showProcess(nextKey);
  }

  // プロセスボタンの設定
  buttons.forEach((button, index) => {
    const key = processKeys[index];

    button.disabled = !enabled[key];

    button.addEventListener("click", () => {
      showProcess(key);
    });

    //createTransitionButton(key, screens[index]);
  });

  // 回答・閉じるボタンの設定
  submitButton.addEventListener("click", checkTransitionAnswers);

  closeButton.addEventListener("click", () => {
    popup.classList.remove("show");
    //currentTransition = null;
  });

  // 初期状態
  showProcess("situation");
}


async function checkSituationBeforeTransition() {
    const response = await fetch("/api/check-situation");

    if (!response.ok) {
        throw new Error("現状把握の確認に失敗しました");
    }

    const result = await response.json();
    return result.success;
}

async function checkFixBeforeTransition() {
    const response = await fetch("/api/check-fix", {
        method: "POST"
    });

    const result = await response.json();

    if (!result.success) {
        alert("設定が正しく修正されていません。設定内容を再確認してください。");
        return false;
    }

    return true;
}


function append(text) {
  //const html = ansiUp.ansi_to_html(text);
  // ANSIエスケープシーケンス（色やカーソル制御コード）を自動で消去する
  const cleanText = text.replace(/\x1B\[[0-9;]*[a-zA-Z]/g, '');
  output.textContent += cleanText;
  output.scrollTop = output.scrollHeight;
}

async function api(path, options = {}) {
  const response = await fetch(path, {headers: {'Content-Type': 'application/json'}, ...options});
  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || '操作に失敗しました');
  return data;
}

/*function connectTerminal() {
  if (terminalSocket) {
    terminalSocket.close();
  }
  output.textContent = `Network Troubleshooting Lab terminal\n${target.value} に対話シェルを接続中…\n`;
  targetState.textContent = '接続中…';
  const scheme = location.protocol === 'https:' ? 'wss' : 'ws';
  terminalSocket = new WebSocket(`${scheme}://${location.host}/api/terminal/${target.value}`);
  terminalSocket.binaryType = 'arraybuffer';
  terminalSocket.onopen = () => {
    targetState.textContent = '対話接続中';
    command.focus();
  };
  terminalSocket.onmessage = event => {
    append(typeof event.data === 'string' ? event.data : decoder.decode(event.data, {stream: true}));
  };
  terminalSocket.onclose = () => { targetState.textContent = '切断'; };
  terminalSocket.onerror = () => { append('\n[ターミナル接続エラー]\n'); };
}*/

function connectTerminal() {
  if (terminalSocket) {
    terminalSocket.close();
  }

  output.textContent =
    `Network Troubleshooting Lab terminal\n${target.value} に対話シェルを接続中…\n`;

  targetState.textContent = '接続中…';

  //document.getElementById('reconnect-button').hidden = true;

  const scheme = location.protocol === 'https:' ? 'wss' : 'ws';

  const ws = new WebSocket(
    `${scheme}://${location.host}/api/terminal/${target.value}`
  );

  terminalSocket = ws;
  ws.binaryType = 'arraybuffer';

  ws.onopen = () => {
    if (terminalSocket !== ws) return;

    targetState.textContent = '対話接続中';
    command.focus();
  };

  ws.onmessage = event => {
    append(
      typeof event.data === 'string'
        ? event.data
        : decoder.decode(event.data, {stream: true})
    );
  };

  ws.onclose = () => {
    if (terminalSocket !== ws) return;

    targetState.textContent = '切断';
    //document.getElementById('reconnect-button').hidden = false;
  };

  ws.onerror = () => {
    if (terminalSocket !== ws) return;

    append('\n[ターミナル接続エラー]\n');
  };
}

document.getElementById('reconnect-button')
  .addEventListener('click', connectTerminal);


function sendTerminal(data) {
  if (!terminalSocket || terminalSocket.readyState !== WebSocket.OPEN) {
    append('\nError: ターミナルは未接続です。\n');
    return;
  }
  terminalSocket.send(data);
}

document.querySelector('#terminal-form').addEventListener('submit', event => {
  event.preventDefault();
  const value = command.value;
  if (value) sendTerminal(`${value}\n`);
  command.value = '';
});

command.addEventListener('keydown', event => {
  if (!event.ctrlKey) return;
  const controls = {c: '\x03', d: '\x04', l: '\x0c'};
  const control = controls[event.key.toLowerCase()];
  if (control) {
    event.preventDefault();
    sendTerminal(control);
  }
});

target.addEventListener('change', () => {
  prompt.textContent = `${target.value} $`;
  connectTerminal();

});

document.querySelector('#clear').onclick = () => { output.textContent = ''; command.focus(); };

/*document.addEventListener('DOMContentLoaded', async () => {
    try {
        await loadProcessData();

        // 最初に現状把握を表示
        showProcess('situation');

    } catch (error) {
        console.error('説明データの読み込みに失敗しました:', error);
    }
});*/

/*setupQuickCommands();
setupScreenSwitch();
loadProcesses();*/

async function initialize() {
  await loadProcesses();

  const transitionQuestions = await loadProcessQuestions();
  const savedProgress = await loadProgress();

  setupQuickCommands();

  if (transitionQuestions) {
    setupScreenSwitch(transitionQuestions, savedProgress);
  }

  //setupTransitionButton();
}

initialize();


async function fault(action) {
  try {
    const data = await api(`/api/fault/${action.fault}/${action.mode}`, {method:'POST'});
    const selected = data.fault ? ` (${data.fault})` : '';
    append(`\n[${action.label}${selected}]\n${data.output || '(完了)'}\n`);
    result.textContent = `${action.label}${selected} を実行しました。`;
    result.className = 'result';
  } catch(e) {
    result.textContent = e.message;
    result.className = 'result fail';
  }
}

document.querySelector('#inject-default').onclick = () => fault({fault:'default-route' , mode:'inject', label:'デフォルトルート障害'});
document.querySelector('#inject-static').onclick = () => fault({fault:'static-route', mode:'inject', label:'スタティックルート障害'});
//document.querySelector('#restore-default').onclick = () => fault({fault:'default-route', mode:'restore', label:'デフォルト経路の復旧'});
//document.querySelector('#restore-static').onclick = () => fault({fault:'static-route', mode:'restore', label:'静的経路の復旧'});
document.querySelector('#inject-server').onclick = () => fault({fault:'server-down' , mode:'inject', label:'サーバダウン'});
document.querySelector('#inject-interface').onclick = () => fault({fault:'interface-down' , mode:'inject', label:'インターフェースダウン'});
document.querySelector('#inject-random').onclick = () => fault({fault:'random', mode:'inject', label:'ランダム障害生成'});

/*document.querySelector('#resultCheck').onclick = async () => {
  result.textContent = '疎通を確認中…';
  result.className = 'result';

  //console.log("test1");

  try {
    const data = await api('/api/connectivity-check', {method:'POST'});
    append(`\n[疎通確認: DNS]\n${data.dns.output}\n[疎通確認: HTTP]\n${data.http.output}\n`);
    result.textContent = data.passed ? '演習完了: Web サーバーへの疎通を確認しました。' : '未完了: DNS名前解決 または HTTP 通信に問題があります。原因を診断して、必要な設定修正をしてください。';
    result.className = `result ${data.passed ? 'success' : 'fail'}`;
  } catch(e) {
    result.textContent = e.message;
    result.className = 'result fail';
  }
};*/

document.querySelector('#resultCheck').onclick = async () => {
  // ① 復旧確認プロセスまで進んでいるか確認
  const progress = await getProgress();

  if (!progress.check) {
    //alert("復旧確認のプロセスまで進んでください。");
    result.textContent = "復旧確認のプロセスまで進んでください。";
    result.className = "result fail";
    return;
  }

  try {
    // ② client1のping成功状態を確認
    const pingResponse = await fetch("/api/check-ping-success");

    if (!pingResponse.ok) {
      throw new Error("pingの実行状況を取得できませんでした。");
    }

    const pingData = await pingResponse.json();

    if (!pingData.success) {
      //alert("client1からpingを実行し、正常な応答が得られることを確認してください。");
      result.textContent = "client1からpingを実行し、正常な応答が得られることを確認してください。";
      result.className = "result fail";
      return;
    }

    // ③ すべての条件を満たした場合のみ演習終了判定を実行
    result.textContent = '疎通を確認中…';
    result.className = 'result';

    const data = await api('/api/connectivity-check', {method:'POST'});

    append(`\n[疎通確認: DNS]\n${data.dns.output}\n[疎通確認: HTTP]\n${data.http.output}\n`);

    result.textContent = data.passed
      ? '演習完了: Web サーバーへの疎通を確認しました。'
      : '未完了: DNS名前解決 または HTTP 通信に問題があります。原因を診断して、必要な設定修正をしてください。';

    result.className = `result ${data.passed ? 'success' : 'fail'}`;

  } catch(e) {
    result.textContent = e.message;
    result.className = 'result fail';
  }
};

async function refreshStatus() {
  try {
    const states = await api('/api/status');
    const active = Object.entries(states).filter(([,v]) => v === 'running').length;
    document.querySelector('#lab-status').textContent = `${active}/7 コンテナ稼働中`;
  } catch {
    document.querySelector('#lab-status').textContent = 'Docker 接続待機中';
  }
}

connectTerminal();
refreshStatus();
setInterval(refreshStatus, 5000);
