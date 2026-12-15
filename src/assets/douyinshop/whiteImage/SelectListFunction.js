// 图片处理 白底图处理
// 列表请求方法

import { ref,reactive,toRaw } from 'vue'
import axios from "axios";
import * as TOOL from '@/assets/JS_Model/tool';
import * as utils from '@/assets/JS_Model/public_model';
const tool = new TOOL.TOOL()// 工具方法
const API = new utils.A_Patch()// 请求接口地址合集



export const WHITEDATA = reactive({

    list:[
        {
            m_id:'',
            name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称
            url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
            task_id:'',
            status:undefined,
            audit_status:undefined,// 素材上传后的-审核状态
            detection:undefined, // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
            w_id:undefined,
            w_url:undefined,
            folder_id:undefined,
            file_path:undefined,
            error_msg:"失败原因"
        },
        {
            m_id:'',
            name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称
            url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
            task_id:'123',// 任务id
            status:'0',// 白底图任务状态undefined=等待 0=处理中1=处理成功2=处理失败
            audit_status:undefined,// 素材上传后的-审核状态
            detection:undefined, // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
            w_id:undefined,
            w_url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_0c530dac914efdbac5ce7291de8530a1_sx_111872_www800-800', // 白底图地址
            folder_id:undefined,
            file_path:undefined,
            error_msg:"失败原因"
        },
        {
            m_id:'',
            name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称
            url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
            task_id:'123',// 任务id
            status:'0',// 白底图任务状态undefined=等待 0=处理中1=处理成功2=处理失败
            audit_status:'1',// 素材上传后的-审核状态
            detection:undefined, // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
            w_id:undefined,
            w_url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_0c530dac914efdbac5ce7291de8530a1_sx_111872_www800-800', // 白底图地址
            folder_id:undefined,
            file_path:undefined,
            error_msg:"失败原因"
        },
        {
            m_id:'',
            name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称
            url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
            task_id:'123',// 任务id
            status:'0',// 白底图任务状态undefined=等待 0=处理中1=处理成功2=处理失败
            audit_status:'2',// 素材上传后的-审核状态
            detection:undefined, // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
            w_id:undefined,
            w_url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_0c530dac914efdbac5ce7291de8530a1_sx_111872_www800-800', // 白底图地址
            folder_id:undefined,
            file_path:undefined,
            error_msg:"失败原因"
        },
        {
            m_id:'',
            name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称
            url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
            task_id:'123',// 任务id
            status:'1',// 白底图任务状态undefined=等待 0=处理中1=处理成功2=处理失败
            audit_status:'4',// 素材上传后的-审核状态
            detection:undefined, // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
            w_id:undefined,
            w_url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_0c530dac914efdbac5ce7291de8530a1_sx_111872_www800-800', // 白底图地址
            folder_id:undefined,
            file_path:undefined,
            error_msg:"失败原因"
        },
        {
            m_id:'',
            name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称
            url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
            task_id:'123',// 任务id
            status:'1',// 白底图任务状态undefined=等待 0=处理中1=处理成功2=处理失败
            audit_status:'3',// 素材上传后的-审核状态
            detection:'0', // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
            w_id:undefined,
            w_url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_0c530dac914efdbac5ce7291de8530a1_sx_111872_www800-800', // 白底图地址
            folder_id:undefined,
            file_path:undefined,
            error_msg:"失败原因"
        },
        {
            m_id:'',
            name: '图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称图片文件名称',// 图片名称
            url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
            task_id:'123',// 任务id
            status:'1',// 白底图任务状态undefined=等待 0=处理中1=处理成功2=处理失败
            audit_status:'3',// 素材上传后的-审核状态
            detection:'1', // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
            w_id:undefined,
            w_url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_0c530dac914efdbac5ce7291de8530a1_sx_111872_www800-800', // 白底图地址
            folder_id:undefined,
            file_path:undefined,
            error_msg:"失败原因"
        },
        {
            m_id:'',
            name: '官方验证白底图失败的案例',// 图片名称
            url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
            task_id:'',// 任务id
            status:'1',// 任务状态 0=处理中 1=处理成功2 =处理失败
            audit_status:'3',// 素材上传后的-审核状态
            detection:'2', // 审核状态 undefined=待审核 0=审核中-1=审核通过-2=审核驳回
            w_id:undefined,
            w_url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_0c530dac914efdbac5ce7291de8530a1_sx_111872_www800-800', // 白底图地址
            folder_id:undefined,
            file_path:undefined,
            error_msg:"失败原因"
        },

        {
            m_id:'',
            name: 'Title 1',// 图片名称
            url:'https://p3-aio.ecombdimg.com/obj/ecom-shop-material/jpeg_m_8f3db9b140651219eb9ad8bfdc52c3c2_sx_224494_www800-800',// 图片链接
            task_id:'',// 任务id
            status:'2',// 白底图任务状态undefined=等待 0=处理中1=处理成功2=处理失败
            audit_status:undefined,// 素材上传后的-审核状态
            detection:undefined, // 审核状态undefined=待审核 0=审核中-1=审核通过-2=审核驳回
            w_id:undefined,
            w_url:undefined, // 白底图地址
            folder_id:undefined,
            file_path:undefined,
            error_msg:"失败原因"
        },
        
        ]
}
    
)

export class WHITELIST {

    // 请求列表
    post =  async () => {
        var res = await axios.post(API.AppSrtoreAPI.whitepiclog.list,{
            "page":1,
            "page_size":10
        })
        console.log(res)
    }


}