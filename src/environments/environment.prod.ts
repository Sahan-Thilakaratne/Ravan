import { NgxLoggerLevel } from 'ngx-logger';

export const environment = {
  production: true,

  //apiUrl: 'http://localhost:5050/',

  apiUrl: 'http://www.smarttagsfl.lk:8080/',
  testUrl:'http://localhost:5050/',


  //sms details
  MASK: 'starsit',
  CAMPAIGN_NAME:'SmartTag',


  logLevel: NgxLoggerLevel.OFF,
  serverLogLevel: NgxLoggerLevel.ERROR
};
