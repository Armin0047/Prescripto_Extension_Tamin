// content/content.js


import { loadBootstrapOnce } from '../modules/bootstrap.js';
import { showMainModal } from '../modules/modalManager.js';
import { checkNoskheExist, fetchDoctorInfo, getKalaInfo,CheckConnectionApi } from '../modules/api.js';
import { ToRial } from '../modules/utils.js';

// ⚠️ در صورت نیاز، متغیرهای وضعیت کلی افزونه
let codetakhsend = 0;
let codetakhsend2 = 0;
let isManfi = 0;
let id = 0;
let Lname = 0;
let Hname = 0;
let CoName = 0;
let inputsabt = 0;
let realValuepass = '';
let realValue = '';
// مرحله اولیه بارگذاری
loadBootstrapOnce();
createFloatingButton();


/**
 * ساخت دکمه شناور برای شروع فرآیند افزونه
 */
function createFloatingButton() {
  const button = document.createElement('button');
  button.id = 'floating-button';
  button.textContent = '📤 ارسال اطلاعات به نرم‌افزار آریا';
  Object.assign(button.style, {
    position: 'fixed',
    top: '50px',
    right: '20px',
    zIndex: '9999',
    backgroundColor: '#4dc473',
    color: 'white',
    padding: '10px 15px',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer'
  });
  document.body.appendChild(button);


console.log("%c  developer by : %cdamavandiarmin@gmail.com  ",'color: red; font-weight: bold; background-color: #f5e8c4','color: green;background-color: #f5e8c4');
  button.addEventListener('click', async () => {
    button.disabled = true;

    try {
      inputsabt = document.getElementById("ctl00_ContentPlaceHolder1_lblReqNum");
      if (!inputsabt||!inputsabt.value) {
        alert("❌ شماره ثبت پیدا نشد");
        return button.disabled = false;
      }  
      showLoginModal();          
    } catch (err) {
      console.error("❌ خطا در فرآیند افزونه:", err.message);
      alert("❌ خطا در اجرا. جزئیات در کنسول.");
    } finally {
      button.disabled = false;
    }
  });
}

/**
 * گرفتن مقدار یک المان توسط شناسه
 * @param {string} id
 * @returns {string}
 */
function getValueById(id) {
  const el = document.getElementById(id);
  return el ? el.value?.trim()||el.innerText.trim() : '';
}

/**
 * تبدیل تاریخ شمسی از فرمت 1399/01/01 به 1399/01/01
 * (در صورتی که جداسازی لازم باشه)
 */
function formatPersianDate(dateStr) {
  return dateStr.replace(/\//g, '/');
}

/**
 * استخراج اطلاعات دارو از جدول
 * @returns {Array<Object>}
 */
function parseDrugTable() {
  const data = [];
  const table = document.querySelector('#ctl00_ContentPlaceHolder1_grdItems_DXMainTable');
  const rows = table?.querySelectorAll('tr.dxgvDataRow_Office2003Blue')||[];

  rows.forEach(row => {
    const cells = row.querySelectorAll('td.dxgv');
    if (cells.length === 13) {
      data.push({
        gencode: cells[1].innerText.trim(),
        drugName: cells[2].innerText.trim(),
        tedUsage: cells[3].innerText.trim(),
        orgShare: cells[4].innerText.trim(),
        per: cells[5].innerText.trim(),
        totalAmount: ToRial(cells[6].innerText.trim()),
        paymentByOrg: ToRial(cells[7].innerText.trim()),
        byOrg: ToRial(cells[8].innerText.trim()),
        byYaraneh: ToRial(cells[9].innerText.trim()),
        subsidy: ToRial(cells[10].innerText.trim()),
        paymentByPatient: ToRial(cells[11].innerText.trim())
      });
    }
    else if (cells.length > 13) {
      data.push({
        gencode: cells[1].innerText.trim(),
        drugName: cells[2].innerText.trim(),
        tedUsage: cells[3].innerText.trim(),
        orgShare: ' در ' + cells[4].innerText.trim() + ' روز ' + cells[4].innerText.trim()  + ' عدد ',
        per: cells[6].innerText.trim(),
        totalAmount: ToRial(cells[7].innerText.trim()),
        paymentByOrg: ToRial(cells[8].innerText.trim()),
        byOrg: ToRial(cells[9].innerText.trim()),
        byYaraneh: ToRial(cells[10].innerText.trim()),
        subsidy: ToRial(cells[11].innerText.trim()) ,
        paymentByPatient: ToRial(cells[12].innerText.trim())
      });
    }
  });

  return data;
}


let ConfigConnection=[];
let result=[];

export async function showLoginModal(){

  const backdrop = document.createElement('div');
  backdrop.id = 'modalBackdropDr';
  backdrop.style = `
    position: fixed;
    top: 0; left: 0;
    width: 100vw; height: 100vh;
    background: rgba(0,0,0,0.5);
    display: flex;
    justify-content: center;
    align-items: center;
    direction: rtl;
    z-index: 9999;`
  ;

  const modal = document.createElement('div');
  modal.id = 'InsertDr';
  modal.style = `
    background: white;
    padding: 25px;
    border-radius: 10px;
    width: 30vw;
    box-shadow: 0 0 20px rgba(0,0,0,0.3);`
  ;

  const content = document.createElement('div');
  content.setAttribute('class','card');
  content.innerHTML = `
    <div class="card-header text-center" style="background:rgb(212, 206, 205);">
        <h5>ورود به نرم افزار</h5>
    </div>
    <div class="container">
    </form>
    <form>
        <div class="row">
                <div class="col-10">
                    <label>نام کاربری</label><br>      
                    <input type="text" name="uidaria" autocomplete="off" id="uidaria" class="form-control" value="" spellcheck="false" placeholder="نام کاربری"/>
                </div> 
                <div class="col-2">            
                </div>      
        </div>
        <div class="w-100"></div>
        <div class="row">
                <div class="col-10">
                    <label>رمز عبور</label><br>            
                    <input type="text" name="pidaria" autocomplete="off" id="pidaria" class="form-control" value="" spellcheck="false" placeholder="رمز عبور"/>
                </div> 
                <div class="col-2">            
                </div>      
        </div>
        <div class="w-100"></div>
        <div class="row">
                <div class="col-10">
                    <label>نام سرور</label><br>            
                    <input type="text" dir="ltr" name="servernamearia"  id="servernamearia" class="form-control text-center" disabled/>
                </div> 
                <div class="col-2">            
                </div>      
        </div>
        <div class="w-100"></div>
        <div class="row">
                <div class="col-10">
                    <label>پایگاه داده</label><br>            
                    <input type="text" name="databasenamearia" id="databasenamearia" class="form-control text-center" disabled/>
                </div> 
                <div class="col-2">            
                </div>      
        </div>
        <div class="w-100"></div><br>
    </form>    
    </div> 
    <div class="card-footer">   
        <div class="row"  style=" position: relative;">
            <div class="col-md-4">
            </div>
            <div class="col-md-4">
            <button class="btn btn-success" id="btnInsideModalDr" style="height:auto;width:100%;top: 0%;bottom: 0%;margin:0;pading:0;">ورود</button>
            </div>
            <div class="col-md-4">
            <button class="btn btn-secondary" id="btnCloseModalDr" style="height:auto;width:100%;top: 0%;bottom: 0%;margin:0;pading:0;">خروج</button>
            </div>
        </div>        
    </div>`
  ;

  modal.appendChild(content);
  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);


  // بستن مدال
  document.getElementById('btnCloseModalDr').addEventListener('click', () => {
    backdrop.remove();
  });

   document.getElementById('btnInsideModalDr').addEventListener('click',async() => {
    const cls = document.getElementById('btnCloseModalDr');
       const ins = document.getElementById('btnInsideModalDr');
       cls.disabled=true;
       ins.disabled=true;
    if(document.getElementById('uidaria').value === null || !document.getElementById('uidaria').value){
          alert("نام کاربری و رمز خود را وارد کنید");
          cls.disabled=false;
          ins.disabled=false;
    }
        
    else   {
       
      ConfigConnection.username = realValue;
      ConfigConnection.pass = realValuepass;
      ConfigConnection.Server = document.getElementById('servernamearia').value;
      ConfigConnection.DataBase = document.getElementById('databasenamearia').value;
      
       result = await CheckConnectionApi(ConfigConnection);               
        if(result.success){        
            const fbutton = document.getElementById('floating-button');
            fbutton.textContent = `در حال واکشی اطلاعات... لطفا کمی صبر کنید` ;
            fbutton.style.backgroundColor =  '#945916';
            fbutton.disabled = true;    
            //console.log(result.data.coName);
            isManfi = result.data.valMojodi;
            id = result.data.id;
            Lname = result.data.lname;
            Hname = result.data.hname;
            CoName = result.data.coName;
            backdrop.remove();
            await MainExtension(ConfigConnection);
            
        }
        else
        {
          alert("⚠️نام کاربری یا رمز ورود اشتباه میباشد⚠️"); 
          cls.disabled=false;
          ins.disabled=false;
        }               
      return result;
    }   
        
  });


  chrome.runtime.sendMessage({ action: 'readConfig' }, (response) => {
    if (response?.config) {
      const config = response.config;
      ConfigConnection = config;
      // حالا می‌تونی هر قسمت از UI رو با مقادیر config پر کنی
      document.getElementById('uidaria').value = config.username || null;
      document.getElementById('pidaria').value = config.pass || null;
      document.getElementById('servernamearia').value = config.Server ;
      document.getElementById('databasenamearia').value = config.DataBase ;
      realValue =document.getElementById('uidaria').value;
      document.getElementById('uidaria').value = '*'.repeat(realValue.length);
      realValuepass =document.getElementById('pidaria').value;
      document.getElementById('pidaria').value = '*'.repeat(realValuepass.length);
    } else {
      console.error('خطا در دریافت تنظیمات:', response?.error || response);
    }
  });

    const input = document.getElementById('uidaria');
    input.addEventListener('input', (e) => {
    const newChar = e.data;
    const currentLength = input.value.length;
    // بررسی حذف کاراکتر
    if (currentLength < realValue.length) {
         realValue = realValue.slice(0, currentLength);
      } else if (newChar !== null) {
        realValue += newChar;
      }
      // نمایش خط تیره به جای کاراکترها
      input.value = '*'.repeat(realValue.length);
    });
    // جلوگیری از کپی‌کردن مقدار ماسک‌شده
    input.addEventListener('copy', (e) => {
      e.preventDefault();
    });
    

    const inputpass = document.getElementById('pidaria');    
    inputpass.addEventListener('input', (e) => {
      const newChar = e.data;
      const currentLength = inputpass.value.length;
      // بررسی حذف کاراکتر
      if (currentLength < realValuepass.length) {
        realValuepass = realValuepass.slice(0, currentLength);
      } else if (newChar !== null) {
        realValuepass += newChar;
      }
      // نمایش خط تیره به جای کاراکترها
      inputpass.value = '*'.repeat(realValuepass.length);
    });
    // جلوگیری از کپی‌کردن مقدار ماسک‌شده
    inputpass.addEventListener('copy', (e) => {
      e.preventDefault();
    });
}




    



async function MainExtension(ConfigConnection){

            const inputsabtvalue = inputsabt.value.trim();
            const inputCodeMelivalue = getValueById("ctl00_ContentPlaceHolder1_lblNationalCode");
            const inputCodeNezamvalue = getValueById("ctl00_ContentPlaceHolder1_lblDocID");
            const inputDateFacvalue = getValueById("ctl00_ContentPlaceHolder1_lblRegDate");
            const inputDateNoskhevalue = getValueById("ctl00_ContentPlaceHolder1_lblReqDate");
            const inputJamKolvalue = getValueById("ctl00_ContentPlaceHolder1_lblPrice");
            const inputSahmsazemanvalue = getValueById("ctl00_ContentPlaceHolder1_lblIs_Note_Patient");
            const inputSahmBimarvalue = getValueById("ctl00_ContentPlaceHolder1_lblPatientPay");
            const inputSpecialvalue = getValueById("ctl00_ContentPlaceHolder1_lblSpecialPatientPrice");
            const inputCustTypevalue = getValueById("ctl00_ContentPlaceHolder1_lblCustType");
            const inputNamebimarvalue = getValueById("ctl00_ContentPlaceHolder1_lblName");

            // گرفتن ردیف‌های جدول
            const data = parseDrugTable();

            // چک نسخه قبلی
            //const dateFormatted = formatPersianDate(inputDateFacvalue);
            const versionCheck = await checkNoskheExist(ConfigConnection,inputsabtvalue, inputCodeMelivalue, inputDateFacvalue.toString().substring(6,10)+inputDateFacvalue.toString().substring(3,5)+inputDateFacvalue.toString().substring(0,2) );
            //console.log(versionCheck);
            if (versionCheck.data.sh_noskhe > 0) {
              alert("❌ این نسخه قبلاً ثبت شده است ❌\n"+" شماره نسخه : " + versionCheck.data.sh_noskhe +"\n قابل پرداخت : "+ToRial(versionCheck.data.jamkolpardakht) + " ريال");
              const fbutton = document.getElementById('floating-button');
              fbutton.textContent = '📤 ارسال اطلاعات به نرم‌افزار آریا';
              fbutton.style.backgroundColor =  '#4dc473';
              return fbutton.disabled = false;
            }

            // وضعیت موجودی منفی
            // const setting = await getMojodiSetting(ConfigConnection);
            // console.log(setting);
            // isManfi = setting.isManfi;

            // دریافت اطلاعات پزشک
            const doctor = await fetchDoctorInfo(ConfigConnection,inputCodeNezamvalue);
            let doctorName = '-', takhasosName = '-';
            if (doctor.success) {
              codetakhsend = doctor.data.codeTakh;
              codetakhsend2 = doctor.data.codetakh2;
              doctorName = doctor.data.nameDoctor;
              takhasosName = doctor.data.takhasos;
            }


            // گرفتن اطلاعات کالاها
            const tamin = {
              ReqNum: inputsabtvalue,
              RegDate: inputDateFacvalue,
              ReqDate: inputDateNoskhevalue,
              TotalAmount: inputJamKolvalue,
              PaymentByOrg: inputSahmsazemanvalue,
              PaymentByPatient: inputSahmBimarvalue,
              Subsidy: inputSpecialvalue,
              CustType: inputCustTypevalue,
              NationalCode: inputCodeMelivalue,
              DocID: inputCodeNezamvalue,
              Radifs: data
            };
            const kalaResult = await getKalaInfo(ConfigConnection,tamin);
            // نمایش مدال اصلی نسخه
            const versionData = {
              ReqNum: inputsabtvalue,
              bimarname: inputNamebimarvalue,
              NationalCode: inputCodeMelivalue,
              NameDrAria: doctorName,
              Takhasos: takhasosName,
              CustType: inputCustTypevalue,
              NezamDr : inputCodeNezamvalue,
              jamkol : inputJamKolvalue,
              datefac : inputDateFacvalue,
              Sahmsazemanvalue :inputSahmsazemanvalue,
              DateNoskhe :inputDateNoskhevalue,
              subsid : inputSpecialvalue,
              SahmBimar : inputSahmBimarvalue,
              codetakh : codetakhsend,
              codetakhsend2 : codetakhsend2,
              isManfi :isManfi,
              CoName : CoName,
              id : id,
              Lname : Lname,
              Hname : Hname,
              Server : ConfigConnection.Server,
              DataBase : ConfigConnection.DataBase,
              username : ConfigConnection.username,
              pass : ConfigConnection.pass,
              APIURL : ConfigConnection.API_URL,
              Radifs: kalaResult.data||[]
            };
            showMainModal(versionData);
}


