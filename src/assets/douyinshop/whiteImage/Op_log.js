// 操作白底图日志方法
import { ref,reactive,toRaw } from 'vue'


export class LOG_FUN {

    // 预设方法响应值
    data = reactive({
        listdata: undefined, // 数据列表 // [] 列表为空
        load_status: true,
        collapsed: true,      // 右侧日志容器
        collopenwidth: 500,   // 右侧日志容器展开时候的宽度
        collclosdwidth: 0,    // 右侧日志容器收起时候的宽度
        collbutton: 10,       // 底部按钮距离
    }); 

    // 切换右侧组件
    changelogo(){
        // PAGEDATA.open=true;
        // console.log('开启抽屉，查看历史记录')
        if(LOG.collapsed){ // 开启日志容器状态
            LOG.collapsed = !LOG.collapsed;
        }else{// 关闭状态
            LOG.collapsed = !LOG.collapsed;
        }
    }

    // 添加日志
    add(log_obj){

        axios.post(API.AppSrtoreAPI.whitepiclog.add, log_obj).then(res=>{
            console.log('添加日志',res)
        })

    }
    // 列表查询
    list(){

    }

}

// 日志调用方法
const LOG = reactive({

    listdata:undefined, // 数据列表 // [] 列表为空
    load_status:true,
    collapsed:true,      // 右侧日志容器
    collopenwidth:500,    // 右侧日志容器展开时候的宽度
    collclosdwidth:0,     // 右侧日志容器收起时候的宽度
    collbutton:10,        // 底部按钮距离

    // 切换右侧组件
    changelogo:()=>{
    // PAGEDATA.open=true;
    // console.log('开启抽屉，查看历史记录')
    if(LOG.collapsed){ // 开启日志容器状态
        LOG.collapsed = !LOG.collapsed;
    }else{// 关闭状态
        LOG.collapsed = !LOG.collapsed;
    }
    },
    // 添加日志
    add:(log_obj)=>{

    axios.post(API.AppSrtoreAPI.whitepiclog.add, log_obj).then(res=>{
        console.log('添加日志',res)
    })



    },
    // 列表查询
    list:()=>{

    }

})