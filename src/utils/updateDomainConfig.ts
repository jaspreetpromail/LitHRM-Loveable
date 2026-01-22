import fs from 'fs';
import path from 'path';

export const updateDomainConfig = (hostName: string) => {
  try {
    const envPath = path.resolve(process.cwd(), '.env.production');
    let envContent = fs.readFileSync(envPath, 'utf8');
    
    // Update VITE_API_URL with new hostname
    envContent = envContent.replace(
      /VITE_API_URL\s*=\s*https?:\/\/app\..+/,
      `VITE_API_URL = https://${hostName}.intelhrm.com/`
    );
    
    fs.writeFileSync(envPath, envContent);
    return true;
  } catch (error) {
    console.error('Error updating domain config:', error);
    return false;
  }
};
