import styles from './main.module.css';
import { ReactElement  } from "react";
import {useOutletContext,useNavigate} from "react-router-dom";
import { deleteUser } from './api/user_api.ts'
const emptyUserImage = '/no-profile-picture-15257_128.png';

export default function Account():ReactElement {
  const {userData,setUserData} = useOutletContext();
  const updateUserData = (newUserName) => {
      setUserData({userName : newUserName,userImage : userData.userImage});
    }
  return (<section className={styles.accountCard}>
  <h1>Account Details</h1>
  <p>
    username: {userData.userName}
    <br />
    Profile Picture:<img src={userData.userImage} alt="User profile picture" />
  </p>
  <LogOutButton />
  </section>);
}

function LogOutButton():ReactElement {
  const navigate = useNavigate();
  const {userData,setUserData} = useOutletContext();
  const resetUserContext = () => {
      setUserData({userName : '',userImage : emptyUserImage});
      navigate('/',{});
    }
  return <button type="button" onClick={resetUserContext}>
      Log Out
    </button>
}

