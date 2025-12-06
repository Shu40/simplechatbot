import React, { useEffect, useRef, useState } from 'react'
import { ZIM } from 'zego-zim-web';
import bg from "./assets/bg.jpg"
function App() {
  const [zimInstance,setZimInstance] = useState(null)
  const [userInfo,setUserInfo] = useState(null)
  const [messageText,setMessageText] = useState("")
  const [messages,setMessages] = useState([])
  const [selectedUser,setSelectedUser] = useState("Shubham")
  const [isLoggedIn,setIsLoggedIn] = useState(false)
  const appID = 1998344593
  const tokenA="04AAAAAGjMfFkADGd188tlei7dKU2g8QCypfifgXAKPoSNRrMx3mIemVEZHc82KwacRdRiRsZ+LJ6Mka5Y6Tr/VBJ4vRjABHMPyPAbWNdU7ID/IUksBbIrXJ+BI1RIZOpTYY4QhP+NIxYV0ENYYShjr4vAR9gxeyuJMxi9JL6ut1UVW6QdAvknL9Dr0gLaYsPEcX48m6Tm8CnSiVk5B5cYLJ3lAr7ot7PG0DIBVH5rQmPDlqXYj7ScV4HZSAT6E8xKkFfdcOAwmd0DdQE=";
  const tokenB="04AAAAAGjMfIMADEjAPeXnSJ5VxCMNnwCx94cNT9pXkRcMMJcFEylL5Yu/k/ygkBh7xbUFO1Nb+9r+6JGV3clTkyk4Ngn3ZQDmD0/A7WDlYyAkLekD83lC6O7wHdNv6emcSjdCytrG434fGQZIQR0p3cDy0m5Y7RcrFdcd3wA8MUG/+289kTNAW+mvSBNG6P0LeDfngebzadBityKhFzzB6YonKHdyOtChwvoFu2LXoZMLJFxkD93fLUijYHbD1+MAfcH2nlVqoXFIAQ==";
   
  const messageEndRef=useRef(null)
  useEffect(()=>{
  const instance=ZIM.create(appID)
  setZimInstance(instance)
  instance.on('error', function (zim, errorInfo) {
    console.log('error', errorInfo.code, errorInfo.message);
});
instance.on('connectionStateChanged', function (zim, { state, event}) {
    console.log('connectionStateChanged', state, event);

});
instance.on('peerMessageReceived', function (zim, { messageList }) {
    setMessages(prev=>[...prev,...messageList])
});

instance.on('tokenWillExpire', function (zim, { second }) {
    console.log('tokenWillExpire', second);
    instance.renewToken(selectedUser==="Shubham"?tokenA:tokenB)
        .then(function(){
          console.log("token-renewed")
            
        })
        .catch(function(err){
          console.log(err)
        })
});
return ()=>{
  instance.destroy()
}
},[])

useEffect(()=>{
  if(messageEndRef.current){
    messageEndRef.current.scrollIntoView({behavior:'smooth'})
  }
  

},[messages])

const handleLogin=()=>{
  const info = {userID: selectedUser, userName:selectedUser==="Shubham"?"Shubham":"Gaurav"};
  setUserInfo(info)

  const loginToken = selectedUser==="Shubham"?tokenA:tokenB
  if(zimInstance){
  zimInstance.login(info, loginToken)
    .then(function () {
      setIsLoggedIn(true)
      console.log("logged in")
    })
    .catch(function (err) {
      console.log("logged fail")
    });
  }else{
    console.log("instance error")
  }
}

const handleSendMessage=()=>{
  if(!isLoggedIn){
    return
  }
  const toConversationID = selectedUser === "Shubham" ? "Gaurav" : "Shubham"; 
const conversationType = 0; 
const config = { 
    priority: 1, 
};

var messageTextObj  = {
  type: 1,
  message: messageText,
  extendedData: '' 
};

zimInstance.sendMessage(messageTextObj, toConversationID, conversationType, config)
    .then(function ({ message }) {
        setMessages(prev=>[...prev,message])
    })
    .catch(function (err) {
        console.log(err)
    });
    setMessageText("")

}

const formatTime=(timeStamp)=>{
  const date = new Date(timeStamp)
  return date.toLocaleTimeString([],{
    hour:'2-digit',minute:'2-digit'
  })
}

  return (
    <div  className='p-[20px] w-full h-[100vh] flex items-center flex-col' style={{
      backgroundImage:`url(${bg})`,
      backgroundSize:"100% 100%"
    }}>
      <h1 className='text-white font-bold text-[30px]'>Real time ChatBot</h1>

      {!isLoggedIn?(
        <div className='w-[90%] max-w-[600px] h-[400px] 
        overflow-auto p-[20px] backdrop-blur shadow-2xl bg-[#00000020]
        mt-[30px] rounded-xl flex flex-col items-center justify-center gap-[30px]
        border-2 border-gray-700'>

          <h1 className='text-[30px] font-semibold text-white'>Select User</h1>
          <select className='px-[50px] rounded-xl py-[5px] bg-[#1f2525] text-white flex
          justify-start' onChange={(e)=>setSelectedUser(e.target.value)} value={selectedUser}>
            <option value="Shubham">Shubham kumar</option>
            <option value="Gaurav">Gaurav chaurasiya</option>


          </select>
          <button className='p-[10px] bg-white font-semibold cursor-pointer
          text-black rounded-lg w-[100px]' onClick={handleLogin}>Login</button>

        </div>
      ):(
      <div className='w-[90%] max-w-[800px] h-[600px] 
        overflow-auto p-[20px] backdrop-blur shadow-2xl bg-[#00000020]
        mt-[30px] rounded-xl flex flex-col items-center gap-[30px]
        border-2 border-gray-700'>
          <h2 className=' text-white text-[20px]'>{userInfo.userName} <span className='text-gray-400'>chatting with</span> {selectedUser==="Shubham"?"Gaurav":"Shubham"}</h2>
          <div className='w-full h-[1px] bg-gray-800'></div>
          <div className='rounded-2xl w-full p-[20px] flex flex-col gap-[10px]
          items-center h-[400px] overflow-auto'>
            {messages.map((msg,i)=>{
              const isOwnMessage=msg.senderUserID==userInfo.userID
              return <div key={i} className={` w-full flex ${isOwnMessage?"justify-end":"justify-start"}`}>

              <div className={`px-[20px] py-[10px] shadow-lg ${isOwnMessage?"bg-[#0f1010] rounded-br-0 rounded-t-2xl rounded-bl-2xl":"bg-[#1c2124] rounded-bl-0 rounded-t-2xl rounded-br-2xl"} text-white `}>
                
                <div>
                  {msg.message}
                </div>
                <div>
                  {formatTime(msg.timestamp)}
                </div>


              </div>



             </div>
            })}
            <div ref={messageEndRef}/>
            <div className='flex item-center justify-center gap-[20px] w-full h-[50px] fixed bottom-0 px-[20px]'>
              <input type="text" placeholder='message' className='rounded-2xl bg-gray-700 outline-none text-white px-[20px] py-[10px] placeholder-white w-full' onChange={(e)=>setMessageText(e.target.value)} value={messageText}/>
              <button className='p-[10px] bg-white text-black rounded-2xl w-[100px] font-semibold' onClick={handleSendMessage}>send</button>

            </div>
            
          </div>

      </div>
      )}
      
    </div>
  )
}

export default App
