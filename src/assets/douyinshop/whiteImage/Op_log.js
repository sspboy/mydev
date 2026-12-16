// [白底图日志]操作日志方法
import { ref,reactive,toRaw } from 'vue'
import axios from "axios";
import * as TOOL from '@/assets/JS_Model/tool';
import * as utils from '@/assets/JS_Model/public_model';
const tool = new TOOL.TOOL()// 工具方法
const API = new utils.A_Patch()// 请求接口地址合集


// 预设方法响应值
const data = reactive({
    listdata: undefined, // 数据列表 // [] 列表为空
    load_status: true,
    collapsed: true,      // 右侧日志容器
    collopenwidth: 500,   // 右侧日志容器展开时候的宽度
    collclosdwidth: 0,    // 右侧日志容器收起时候的宽度
    collbutton: 10,       // 底部按钮距离
}); 

export class LOG_FUN {

    data = data;    // 将外部 data 挂载到实例上，方便通过 this.data 访问

    // 切换右侧组件
    changelogo(){

        // PAGEDATA.open=true;
        if(data.collapsed){ // 开启日志容器状态
            data.collapsed = !data.collapsed;
        }else{// 关闭状态
            data.collapsed = !data.collapsed;
        }
    }

    // ==================================添加方法
    ADD = {
        
        post:(log_obj)=>{
            console.log(log_obj)
            // axios.post(API.AppSrtoreAPI.whitepiclog.add, log_obj).then(res=>{
            //     console.log('添加日志',res)
            // })
        },

    }

    



    // ==================================列表方法
    LIST = {

        select:async()=>{
            var res = await axios.post(API.AppSrtoreAPI.whitepiclog.list,{
                "page":1,
                "page_size":10
            })
            console.log(res)
        },

        find:()=>{

        },

    }

    // 翻页面
    PAGE = {


    }

    // ==================================详情方法
    DETAILE= {

    }


    // ==================================删除方法
    DEL = {

    }



}