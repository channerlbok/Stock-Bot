import styles from './main.module.css';
import { ReactElement,useState,ChangeEvent,createContext,useContext,ReactNode  } from "react";
import { useNavigate,Link,useOutletContext  } from "react-router-dom";
const emptyUserImage = '/no-profile-picture-15257_128.png';
import { createUser } from './api/user_api';

interface MessageContextType {
  message: string;
  setMessage: (newMessage: string) => void;
}

const MessageContext = createContext<MessageContextType | undefined>(undefined);

export default function CreateUser(): ReactElement  {

  return (
    <section className={styles.authCard}>
      <h1>Create an account</h1>
      <p>Get started with StockPile.</p>
      <MessageProvider>
        <CreateUserForm />
  
        <MessageDisplay />
      </MessageProvider>
  
    </section>
  );
}

const useMessage = (): MessageContextType => {
  const context = useContext(MessageContext);
  if (!context) {
    throw new Error('useMessage must be used within a MessageProvider');
  }
  return context;
};

const MessageProvider = ({ children }: { children: ReactNode }) => {
  const [message, setMessage] = useState<string>('');

  return (
    <MessageContext.Provider value={{ message, setMessage }}>
      {children}
    </MessageContext.Provider>
  );
};

const MessageDisplay = () => {
  const { message } = useMessage();
  return <p role="alert">{message}</p>;
};

function CreateUserForm():ReactElement {
  const navigate = useNavigate();
  const {userData,setUserData} = useOutletContext();
  const updateUserData = (newUserName:string) => {
      setUserData({userName : newUserName,userImage : userData.userImage});
    }
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    profile_pic: ''
  });
  const { setMessage } = useMessage();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    
    e.preventDefault(); // Prevents the page from refreshing
    console.log('Submitted Data:', formData);
    try {
      const submitUserResult = await createUser(
        formData.username,
        formData.password,
        formData.email,
        formData.profile_pic
      );
      console.log('there was a result:',submitUserResult);
      if (submitUserResult?.error) {
        
        console.log('there was an error:',submitUserResult.error);
        if (submitUserResult.error === 'UNIQUE constraint failed: users.email') {
          setMessage('This email is already in use, please use the password recovery option');
        } else if (submitUserResult.error === 'UNIQUE constraint failed: users.username') {
          setMessage('This username is already in use, please use the password recovery option');
        } else {
          setMessage('An Unknown error occurred, please contact support');
        }
      } else {
        updateUserData(formData.username);
        navigate('/',{});
      }
    } catch (error) {
      if (error instanceof Error) {
        console.error('there was an error:',error);
      } else {
        console.error('there was an error that was not of type Error:',typeof error);
      }
    }
  };

  return (
  <>
        <form onSubmit={handleSubmit}>
      <div>
        <label htmlFor="username">Username:</label>
        <input
          type="text"
          id="username"
          name="username"
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label htmlFor="password">Password:</label>
        <input
          type="password"
          id="password"
          name="password"
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label htmlFor="email">Email:</label>
        <input
          type="email"
          id="email"
          name="email"
          onChange={handleChange}
          required
        />
      </div>

      <div>
        <label htmlFor="profile_pic">Link to profile picture?</label>
        <input
          type="url"
          id="profile_pic"
          name="profile_pic"
          onChange={handleChange}
        />
      </div>

      <button type="submit">Create account</button>
    </form>
  </>);
}
