import fs from 'fs';
import path from 'path';

export const updateDomainConfig = (hostName: string) => {
  try {
    const envPath = path.resolve(process.cwd(), '.env.staging');
    let envContent = fs.readFileSync(envPath, 'utf8');
    
   envContent = envContent.replace(
      /VITE_API_URL\s*=\s*https?:\/\/app\..+/,
      `VITE_API_URL = https://${hostName}.bcoder.online/`
    );
    
    fs.writeFileSync(envPath, envContent);
    return true;
  } catch (error) {
    console.error('Error updating domain config:', error);
    return false;
  }
};
