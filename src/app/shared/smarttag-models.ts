import { SrvRecord } from "dns";

export interface StyleMasterBasic{
    nStyleCode: number;
    cStyleNumber: string;
}

// --------------------- off standard -----------------------------

export const USER_ROLE = {
    "WORKJOB":"WORKJOB",
    "OFFSTAND":"OFFSTAND"
}

export const USER_TYPE = {
    "MECHANIC":"MECHANIC",
    "ELECTRICIAN" : "ELECTRICIAN",
    "ME":"ME",
    "EL":"EL"
}

export const LEADER_SHIP = {
    "USER":"USER",
    "LEADER":"LEADER"
}

export const TIME_OUT = 60*1000*5;

export const ROUTE_ACTION = {
    "GO_TO_REQUESTS":"REQUESTS",
    "GO_TO_PENDING":"PENDING",
    "NO_ACTION":"NO_ACTION"
}

export const UPDATE_STATUS ={
    "START":'s',
    "COMPLETE":'c',
    "END":'e'
}


export interface OffStandRequests{
    description:string;
    id:number;
    FactoryCD:string;
    FistName:string;
    JobRequestOn:string;
    JobStart:string;
    LastName:string;
    LineID:number;
    Section:string;
    TransID:number;
    cOffStandardDescription:string;
    confimationStatus:boolean;
    startButtonDesc:string;
    stopButtonDesc:string;
    hoursSinceStart:string;
    cOffstandardGroup:string;
    JobResponsible:string;
    
}


export interface UserDropdownValues{
    cFirstName:string;
    cLastName:string;
    Role:string;
    JobuserID:number;
    JobCat:string;
    EPF_No:number;
}

export interface LeaderOffStandRequests{
    description:string;
    id:number;
    FactoryCD:string;
    FistName:string;
    JobRequestOn:string;
    JobStart:string;
    LastName:string;
    LineID:number;
    Section:string;
    TransID:number;
    cOffStandardDescription:string;
    confimationStatus:boolean;
    startButtonDesc:string;
    stopButtonDesc:string;
    hoursSinceStart:string;
    cOffstandardGroup:string;
    nJobRollUserID:number;
    JobResponsible:string;
    
}

export interface OffStandRequestsManage{
    FirstName:string;
    JobAssingto:string;
    LastName:string;
    cFtyCD:string;
    cJob_Start_Time:string;
    cOffStandardDescription:string;
    cSectionName:string;
    dOffStad_Request_Date:string;
    nLineID:number;
    nTransactionId:number;
    confimationStatus:boolean;
    deleteButtonDesc:string;
    FullName:string;
    JobResponsible:string;
 
}

export interface OffStandRequestsOption{
    cOffStandardDescription:string;
    nOffStandardID:number;
    bSMSEnable:boolean;
    nOffstandardOrder:number;
    cOffStandardSinhala:string;
    cOffStandardTamil:string;
}

export interface OffStandardLogin{
    LogFrom:string;
    UserRFID:string;
    FactoryCd:string;
    EpfNO:string;
    TerminalName:string;
}

export interface LoggedInfo{
    nUserID:number;
    EmployeeEPF:string;
    cFirstName:string;
    cLastName:string;
    UserRole:string;
    cLevel:string;
    isUserLoggedIn:boolean;
    LineID:number;
    JobLeader:string;
    routeActionStatus:string;
}

export interface SMSInfo{
    LineNumber:string;
    Offstandard:string;
    UserName:string;
    cMobileNo:string
}

export interface SMSBODY{
    clientRef:string;
    number:string;
    mask:string;
    text:string;
    campaignName:string;
}

//------------------------------------------------------------------

export interface Style{
    nStyleCode:number;
    cStyleNumber:string;
    cTrackingNumber:string;
    cOracleStyleName:string;
    bWashYes:string;
    nNoOfTag:number;
    dSCreateDate:Date;
    nStyleStatusID:string;
    nOPSstyleCode:string;
    cStatus:string;
}

export interface Bundle{
    isChecked: boolean,
    nTranactionID: number,
    cStyleNumber: string,
    nStyleCode: number,
    cSectionName: string,
    nBgbundle_nbr: number,
    cJobDescription: string,
    cYear: string,
    cCutNo: string,
    cLayNo: string,
    cBSize: string,
    cBColor: string,
    cBShade: string,
    nBTHour: number,
    nTQty: number,
    cBTLocation: string,
    dBTScanDate: Date,
    dFirstScanDate: Date,
    nTerminalID: number

}

export interface PendingBundle{
    cStyleNumber: string,
    cCutNo: string,
    nBgbundle_nbr: number,
    nBQty: number,
    CurrentLine: string,
    CurrentJob: string,
    cLayNo: string,
    cBShade: string,
    cBColor: string,
}

export interface Thing {
    a: number,
    b: number,
    c: number
  }


// ============= pending and assign rfid models =================

export interface PendingRFID {

    cCutNo:string;
    CutBundleNo:string,
    cStyleNumber:string;
    cLayNo:string;
    CutYear:string;
    CutDate:string;
    CutFactory:string;
    nBQty:number;
    nBgbundle_nbr:string;
    cBColor:string;
    nStyleCD:number;
    cBSize:string;
    nCutID:number;
    isChecked:boolean;
    

}


export interface PendingBundle {

    cCutNo:string;
    NoOfBundles:string,
    cStyleNumber:string;
    cTrackingNumber:string;
    cLayNo:string;
    cYear:string;
    dCutdate:string;
    cCutFty:string;
    CutLot:string;
    isChecked:boolean;
    nCutID:string;

    

}

export interface SelectedCutLayerToCreateRfid{

    nRFID_GenID:number;
    CutBundleNumber:number;
    CutNumber:string;
    CutYear:string;
    LayNumber:string;
    CutDate:string;
    CutFactory:string;
    cStyleNumber:string;
    BundleQuantity:number;
    nCutID:number;
    nCard_Status_ID:number;
    nNoOfTag:number;
    nBgbundle_nbr:number;
    nStyleCD:number;
    cBColor:string;
}

export interface RFIDAssignedBundle{

    nBundleNumber:number;
    cRFIDnumber:string;
    nBundleQty:number;
    nTagSerial:number;
    nStyleCD:number;

}

export interface FoundRFIDBundle{

    cStyleNumber:string;
    cYear:string;
    cCutNo:string;
    cLayNo:string;
    cBColor:string;
    nBgBnno:number;
    nBTQty:number;
    cCutFty:string;
    nBgbundle_nbr:number;

}

export interface AssignedRFID{

    cStyleNumber:number;
    nBgnmber:number;
    cYear:string;
    cLayNo:string;
    cCutNo:string;
    cCutFty:string;
    cRFIDnumber:string;
    cBColor:string;
    nTagSerial:number;
    nBTQty:number;

}


export interface ScannedRFIDs{
    cLayNo:string;
    cCutNo:string;
    nBgBnno:number;
    crfid:string;
    copy:string;
}

export interface PrintInput{
    CutNumber:string;
    LayNumber:string;
    BundleNumber:number;
}


export interface MasterJob{
    nJobID: number;
    cJobDescription: string;
    bManageSequance: string;
}

export interface SummeryProduction{
    cSectionName: string;
    cBgCut_nbr: string;
    cStyleNumber: string;
    cBgColor: string;
    BgSize: string;
    cBgshade: string;
    nTQty: number;
    cJobDescription: string;
}

export interface OffStand{
    cSectionName: string;
    OffStdCode: string;
    cOffStandardDescription: string;
    Hrs1: number;
    Hrs2: number;
    Hrs3: number;
    Hrs4: number;
    Hrs5: number;
    Hrs6: number;
    Hrs7: number;
    Hrs8: number;
    Hrs9: number;
    Hrs10: number;
    TotalMinute: number;
}

export interface clockData{
    Emp_ID: number;
    nLineID: number;
    Name: string;
    Designation: string;
    Clock_In_Time: Date;
    Clock_Out_Time: Date;
    TerminalNo: number;
}

export interface clockDataSumm{
    Team: number;
    HELPER: number;
    LAYERS: number;
    MO: number;
    PRESSER: number;
    QC: Date;
    SH: number;
    TTL: number
}

export interface groupeByLine {
    line: string;
    clockData: any;
  }


// =========================== Master Line ====================================



export interface MasterLine{
    nLineID:number;
    cSectionName:string;
    cFtyCD:string;
    cERP_Line:number;
    cSmart_Line:string;
    cSupName:string;
    cMecName:string;
    cElecName:string;
    cGrpnm:string;
    cType:string;

   
}

export interface MasterLineMSE{
    nUserID:number;
    cName:string;
}

export interface MasterLineApiCall{
    LineID:number,
    Lineno: number,
    Fty: string,
    Description: string,
    SmartLine:string,
    // SupsrId: number,
    // MechncId: number,
    // ElectcnId: number,
    Type: string,
    lines:any[]
}

export interface MasterLineInsert{
    Lineno: string,
    Fty: string,
    Description: string,
    // SupsrId: number,
    // MechncId: number,
    // ElectcnId: number,
    Type: string,
    lines:any[]
}

export interface Group {
    nUsrID: number;
    bAsn: number;
    cName: string;
    cMobileNo: string;
  }


// export interface TodayOutput{
//     hour:number;
//     output:number;
//     offstandard:number;
// }

  export interface Factory {
    cFactoryName: string;
  }

