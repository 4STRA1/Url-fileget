const WORKER_URL =
  "https://YOUR-WORKER.workers.dev/";

async function scanSite(){

  const url =
    document
    .getElementById("urlInput")
    .value
    .trim();

  const result =
    document.getElementById("result");

  const status =
    document.getElementById("status");

  result.innerHTML = "";

  if(!url){

    alert("URLを入力してください");

    return;
  }

  status.textContent =
    "取得中...";

  try{

    const workerRequest =

      WORKER_URL +
      "?url=" +
      encodeURIComponent(url);

    const res =
      await fetch(workerRequest);

    if(!res.ok){

      throw new Error(
        "Fetch Failed"
      );
    }

    const html =
      await res.text();

    const parser =
      new DOMParser();

    const doc =
      parser.parseFromString(
        html,
        "text/html"
      );

    const files =
      new Set();

    // img
    doc
    .querySelectorAll("img")
    .forEach(el=>{

      const src =
        el.src || "";

      if(
        src.match(
          /\.(png|jpg|jpeg|webp|gif)(\?|$)/i
        )
      ){
        files.add(src);
      }
    });

    // audio
    doc
    .querySelectorAll("audio")
    .forEach(el=>{

      const src =
        el.src || "";

      if(
        src.match(
          /\.(mp3|wav|ogg)(\?|$)/i
        )
      ){
        files.add(src);
      }
    });

    // video
    doc
    .querySelectorAll("video")
    .forEach(el=>{

      const src =
        el.src || "";

      if(
        src.match(
          /\.(mp4|webm)(\?|$)/i
        )
      ){
        files.add(src);
      }
    });

    // links
    doc
    .querySelectorAll("a")
    .forEach(el=>{

      const href =
        el.href || "";

      if(
        href.match(
          /\.(png|jpg|jpeg|webp|gif|mp3|wav|ogg|mp4|webm)(\?|$)/i
        )
      ){
        files.add(href);
      }
    });

    // html全体検索
    const matches =
      html.match(
        /https?:\/\/[^"' ]+\.(png|jpg|jpeg|webp|gif|mp3|wav|ogg|mp4|webm)(\?[^"' ]*)?/gi
      ) || [];

    matches.forEach(v=>
      files.add(v)
    );

    const list =
      [...files];

    status.textContent =
      `${list.length} 件検出`;

    if(list.length === 0){

      result.innerHTML =
        "ファイルが見つかりませんでした";

      return;
    }

    list.forEach(file=>{

      const isImage =
        file.match(
          /\.(png|jpg|jpeg|webp|gif)(\?|$)/i
        );

      const isAudio =
        file.match(
          /\.(mp3|wav|ogg)(\?|$)/i
        );

      const isVideo =
        file.match(
          /\.(mp4|webm)(\?|$)/i
        );

      const item =
        document.createElement("div");

      item.className =
        "item";

      item.innerHTML = `

        <input
          type="checkbox"
          class="file-check"
          value="${file}"
        >

        ${
          isImage
          ? `
            <img src="${file}">
          `
          : `
            <div class="preview-box">
              ${
                isAudio
                ? "AUDIO"
                : isVideo
                ? "VIDEO"
                : "FILE"
              }
            </div>
          `
        }

        <div class="info">

          <div class="type">

            ${
              isImage
              ? "画像"
              : isAudio
              ? "音声"
              : "動画"
            }

          </div>

          <div class="url">
            ${file}
          </div>

        </div>
      `;

      result.appendChild(item);
    });

    updateSelectedCount();

  }catch(err){

    console.error(err);

    status.textContent =
      "取得失敗";

    result.innerHTML = `
      CORS制限または
      対象サイト制限により
      取得できませんでした
    `;
  }
}

function getChecks(){

  return [
    ...document.querySelectorAll(
      ".file-check"
    )
  ];
}

function updateSelectedCount(){

  const count =
    getChecks()
    .filter(v=>v.checked)
    .length;

  document
  .getElementById(
    "selectedCount"
  )
  .textContent =
    `${count} 件選択`;
}

function selectAll(){

  getChecks().forEach(v=>{
    v.checked = true;
  });

  updateSelectedCount();
}

function clearAll(){

  getChecks().forEach(v=>{
    v.checked = false;
  });

  updateSelectedCount();
}

async function downloadSelected(){

  const selected =
    getChecks()
    .filter(v=>v.checked);

  if(selected.length === 0){

    alert(
      "ファイルを選択してください"
    );

    return;
  }

  for(const check of selected){

    try{

      const a =
        document.createElement("a");

      a.href =
        check.value;

      a.download = "";

      document.body.appendChild(a);

      a.click();

      a.remove();

      await new Promise(r=>
        setTimeout(r,500)
      );

    }catch(err){

      console.error(err);
    }
  }
}

document.addEventListener(
  "change",
  e=>{

    if(
      e.target.classList.contains(
        "file-check"
      )
    ){
      updateSelectedCount();
    }
  }
);