// 发布商品 ======  基础信息方法

import { reactive,ref,toRaw } from "vue";
import { 
  PageproductRuleOcject
} from '@/assets/douyinshop/productmanagement/Add';
import * as TOOL from '@/assets/JS_Model/tool';
import * as TABLE from '@/assets/JS_Model/TableOperate';
import * as utils from '@/assets/JS_Model/public_model';
import axios from 'axios';
const tool = new TOOL.TOOL()            // 工具方法
const API = new utils.A_Patch()         // 请求接口地址合集

// 当前页面验证状态：：Basic_page_state::当前所有字段规则必须通过 才能进行下一步
// 每个字段规则明细必须罗列清晰，引导明确


// 输出数据对象
export const BasiData = reactive({
    info:"hehe"
})



// 获取基础信息
export const Basi = reactive({

    get:async()=>{

        try{

            var r_obj = JSON.parse(JSON.stringify(formState))


            // 白底图 必填验证
            // if(!whiteimg_Fun.get()){
            //     tool.Fun_.message('error','白底图必填-不能为空')
            //     return
            // }else{// 加载白底图
            //     r_obj.white_back_ground_pic_url = whiteimg_Fun.PicList.value[0].byte_url;
            // }
            // console.log('白底图', toRaw(whiteimg_Fun.PicList.value))


            // 主图视频 必填验证
            // if(!video_Fun.get()){
            //     tool.Fun_.message('error','主图视频必填-不能为空')
            //     return
            // }

            
            if(video_Fun.PicList.value.length !== 0){
                r_obj.material_video_id = video_Fun.PicList.value[0].video_info.vid;
            }
            // console.log('主图视频', toRaw(video_Fun.PicList.value))

            // 3:4长图
            if(Longimg_Fun.PicList.value.length !== 0){
                let img_list = []
                Longimg_Fun.PicList.value.forEach(ob=>{
                    let url = ob.byte_url
                    img_list.push(url)
                })
                r_obj.main_image_three_to_four = img_list.join('|');
            }
            // console.log('3:4长图', toRaw(Longimg_Fun.PicList.value))

            // 验证基础信息表单
            await Base_formRef.value.validate().catch(err => {
                err.formName = '基础信息'
                throw err
            })


            // 验证通过：：：必填值都填写了；删除为空的非必填键值
            Object.keys(r_obj).forEach(key => {

                if(!r_obj[key]){// 值不为undefinde
                    delete r_obj[key];
                }
            });

            // 品牌id
            if(r_obj.standard_brand_id.brand_id){ // 不为空
                r_obj.standard_brand_id = r_obj.standard_brand_id.brand_id;
            }else{ // 为空删除
                delete r_obj['standard_brand_id']
            }

            // 运费模板id取值
            r_obj.freight_id = r_obj.freight_id.value;
            
            // 尺码模板取值
            r_obj.size_info_template_id = r_obj.size_info_template_id.value;

            // 发货地址取值
            if(r_obj.shipping_origin_info.shipping_origin_id){ // 不为空
                r_obj.shipping_origin_info.shipping_origin_type = r_obj.shipping_origin_info.shipping_origin_type;
                r_obj.shipping_origin_info.shipping_origin_id = r_obj.shipping_origin_info.shipping_origin_id;
            }else{// 为空删除
                delete r_obj['shipping_origin_info']
            }
            // 7天无理由
            r_obj.after_sale_service = {
                "supply_day_return_selector":"7-" + r_obj.after_sale_service
            }

            console.log(r_obj);

            return r_obj

        }catch(err){// 错误信息

            console.log(err)
            
            tool.Fun_.message('info',err.errorFields[0].errors)
            throw err
        }
    },

})


// 基础信息===========开始

// 基础信息【验证】
export const Basedata = reactive({

    freighttemplate_open:false,     // 运费模板-图片显示状态配置
    sizetemplate_open:false,        // 尺码模板-图片显示状态配置
    brand_list_open:false,          // 品牌列表-组件显示状态配置
    selectimg_open:false,           // 选择图片素材-组件显示状态配置
    setimg_name:undefined,          // 指定添加图片的对象

    // 变更添加素材类型
    change_material_type:(typeName)=>{
        Basedata.selectimg_open = true;
        Basedata.setimg_name = typeName; // 指定添加图片的对象
    },
    // 规格图片
    change_spec_imng_fun:(typeName, item)=>{
        Basedata.selectimg_open = true;
        Basedata.setimg_name = typeName; // 指定添加图片的对象
        Basedata.sku_img_obj = item;
    },
    // 选择尺码
    chang_sizetemplate:()=>{
        Basedata.sizetemplate_open = true;
    },

    // 选择运费模板
    chang_freighttemplate:()=>{
        Basedata.freighttemplate_open = true;
    },

    // 选择品牌
    change_brand_list:()=>{
        Basedata.brand_list_open = true;
    },

    // 选择运费模板==回调方法
    selectfreight_callback: (data)=>{
        // 填充id
        var f_id = data.id
        var f_name = data.name
        // 填充名称
        formState.freight_id.value = f_id
        formState.freight_id.name = f_name
        // console.log(formState.freight_id)
    },

    // 选择尺码模板==回调方法
    selectsizetemplate_callback: (data)=>{
        // 填充id
        var s_id = data.id;
        var s_name = data.name;
        // 填充名称
        formState.size_info_template_id.value = s_id
        formState.size_info_template_id.name = s_name
        // console.log(formState.size_info_template_id)
    },

    // 选择品牌回调方法
    selectbrand_callback: (data) => {
        // 填充id
        formState.standard_brand_id.brand_id = data.brand_id;
        formState.standard_brand_id.brand_name = data.name_cn;
        console.log(data)
    },

    // 选择图片回调
    Add_Callback:(data)=>{

        var type = Basedata.setimg_name;        // 添加类型
        if(type == 'long_img_List'){            // 判断回调type：：：3:4长图添加
            Longimg_Fun.add(data)               // 添加长图方法
        }else if(type == 'white_img'){          // 判断回调type：：：白底图添加
            whiteimg_Fun.add(data)              // 添加白底图方法
        }else if(type == 'video_info'){
            video_Fun.add(data)                 // 添加视频方法
        }
    },

    // 转移售后服务0-8
    after_sale_list:(data)=> {

        var value = "7-"+ data
        return {"supply_day_return_selector":value}
        // {value:0,name:'不支持退换'},
        // {value:1,name:'支持7天无理由退换'},
        // {value:2,name:'支持15天无理由退换'},
        // {value:3,name:'支持30天无理由退换'},
        // {value:4,name:'支持60天无理由退换'},
        // {value:5,name:'支持90天无理由退换'},
        // {value:6,name:'支持180天无理由退换'},
        // {value:7,name:'支持365天无理由退换'},
        // {value:8,name:'其他售后服务'}
    },

})

// 基础信息验证对象
export const Base_formRef = ref();

// 表单数据绑定
export const formState = reactive({

    product_type:'0',               // 商品类别
    mobile:'18888888888',           // 客服电话
    name:undefined,                 // 商品标题
    recommend_remark:undefined,     // 推荐语：不能含emoj表情
    standard_brand_id:{brand_id: undefined, brand_name: undefined},    //品牌id
    pay_type:'1',                   // 支付类型
    freight_id:{"name":"包邮","value":0},           // 运费模板
    size_info_template_id:{"name":undefined,"value":undefined},// 尺码模板

    remark:undefined,               // 商家备注
    
    // 限购
    limit_per_buyer:undefined,          // 每个用户累计限购件数
    maximum_per_order:undefined,        // 每个用户每次下单限购件数
    minimum_per_order:undefined,        // 每个用户每次下单至少购买的件数

    // 导购短标题
    short_product_name:undefined,

    // 售后保障-7天无理由 "after_sale_service":"{\"supply_day_return_selector\":\"7-0\"}" 
    after_sale_service:"1",

    // 发货地址
    shipping_origin_info:{
        "shipping_origin_type":undefined, // 发货地类型 1单地址 2多地址
        "shipping_origin_id":undefined, // 发货地id
        "address":undefined// 地址描述
    }
    
})

// 基础信息验证规则
export const rules = ref({

    // 标题
    name: [
        {
            required: true,
            message: '商品标题不能为空',
            trigger: 'change',
        },
        {
            min: 4,
            max: 30,
            message: '至少4个汉字,不超过30个汉字,不能含emoj表情.',
            trigger: 'blur',
        },
    ],

    // 客服电话
    mobile:[{
            required: true,
            message: '客服电话不能为空',
            trigger: 'change',
    }],

    // 商品类型
    product_type:[{
        required: true,
        message: '类型不能为空!',
        trigger: 'change',
    }],

    // 支付方式
    pay_type:[
        {
            required: true,
            message: '支付方式不能为空!',
            trigger: 'change',
    }],

    // 提交方式
    commit:[
        {
            required: true,
            message: '提交方式不能为空!',
            trigger: 'change',
    }],
    // 运费模板
    freight_id:[
        {
            required: true,
            message: '运费模板不能为空!',
            trigger: 'change',
    }],
    //  尺码模板
    size_info_template_id:{
        name:[{
            message:'尺码模板必填',
            required: false,
            trigger:'onChange'
        }]
    },
    // 发货地址
    shipping_origin_info:{
        address:[{
            message:'发货地址必填',
            required:false,
            trigger:'change'
        }]
    }
})

// 3:4长图
export const Longimg_Fun = {

    PicList:ref([]),
    // 删除长图
    del:(idx)=>{
        Longimg_Fun.PicList.value.splice(idx, 1);
    },
    // 添加长图
    add:(data)=>{

        data.forEach((obj, idx)=>{

            var material_type = obj.material_type;
            if(material_type === 'video'){
                
                tool.Fun_.message('info','【3:4长图】不能选择视频，请选择图片素材！')
                return

            }else{

                Longimg_Fun.PicList.value.push(obj)

            }

        })
        if(Longimg_Fun.PicList.value.length > 5){
            Longimg_Fun.PicList.value = Longimg_Fun.PicList.value.slice(0, 5)
        }
    },
    // 获取长图
    get:()=>{

        var res = Longimg_Fun.PicList.value;

        if(res.length >0){

            var res_text = ''
            res.forEach((obj,index)=>{
                res_text = res_text + obj.byte_url  + '|'
            })

            return res_text.slice(0, -1)

        }else{
            return false
        }
    }
}

// 白底图
export const whiteimg_Fun={

    check_load:ref(false),//提交白底图检测状态
    alert_state:ref(false),// 白底图验证提示状态该-隐藏-显示
    alert_text_image:ref({
        image_url:undefined,
        text:undefined
    }),//白底图验证提示语句-文本
    PicList:ref([]),

    // 删除白底图
    del:()=>{
        whiteimg_Fun.PicList.value.length = 0
    },

    // 添加白底图
    add:(data)=>{

        // 提示初始化 == 开始
        whiteimg_Fun.alert_state.value = false;
        whiteimg_Fun.alert_text_image.value.text = undefined;
        whiteimg_Fun.alert_text_image.value.image_url = undefined;
        // 提示初始化 == 结束

        whiteimg_Fun.PicList.value.length = 0;
        var obj = data[0];
        var material_type = obj.material_type;
        if(material_type == 'photo'){
            var photo_info = obj.photo_info;
            var pic_width = photo_info.width;      // 宽度
            var pic_height = photo_info.height;     // 高度
            if(pic_width == pic_height){
                
                // 验证白底图
                console.log(obj)
                // whiteimg_Fun.PicList.value.push(obj)
                whiteimg_Fun.oncheck(obj) // 检测白底图

            }else{
                tool.Fun_.message('info','【白底图】长宽比例需要1:1,不小于600X600.')
            }
        }else if(material_type == 'video'){
            tool.Fun_.message('info','【白底图】不能选择视频，请选择图片素材！')
        }
    },

    // 验证白底图
    get:()=>{
        var res = whiteimg_Fun.PicList.value;
        if(res.length >0){
            return res[0].byte_url
        }else{
            return false
        }
    },

    // 白底图验证
    oncheck:(url_obj)=>{
        
        whiteimg_Fun.check_load.value = true;// 检测load状态开启

        // pred 预测是否完成。判断成功的条件： pred == 1 且 type == 0
        // type 0 代表合规，1 为边界问题，2 为无主体，3 含水印 / Logo，4 画面不居中，5 存在色块遮挡，6 背景非白底。

        let url = url_obj.byte_url;// 素材图片地址

        axios.post(API.AppSrtoreAPI.dou_product.imgwhiteCheck,{

            "image_url":url

        }).then((res)=>{
            
            // console.log(res) // 白底图验证结果

            var pred = res.data.data.pred;
            var type = res.data.data.type;

            if(pred ==1 && type[0] == 0){
                
                whiteimg_Fun.check_load.value = false;// 检测load状态关闭
                whiteimg_Fun.alert_state.value = false;
                whiteimg_Fun.alert_text_image.value.text = undefined;
                whiteimg_Fun.alert_text_image.value.image_url = undefined;
                whiteimg_Fun.PicList.value.push(url_obj) // 添加到页面

            }else{
                var m_text = '驳回原因为：图片'
                type.forEach(value=>{
                    if(value==1){
                        whiteimg_Fun.alert_state.value = true;
                        m_text = m_text + '边界问题' + " "
                    }else if(value==2){
                        whiteimg_Fun.alert_state.value = true;
                        m_text = m_text + '无主体' + " "
                    }else if(value==3){
                        whiteimg_Fun.alert_state.value = true;
                        m_text = m_text + '含水印/Logo' + " "
                    }else if(value==4){
                        whiteimg_Fun.alert_state.value = true;
                        m_text = m_text + '画面不居中' + " "
                    }else if(value==5){
                        whiteimg_Fun.alert_state.value = true;
                        m_text = m_text + '存在色块遮挡' + " "
                    }else if(value==6){
                        whiteimg_Fun.alert_state.value = true;
                        m_text = m_text + '背景非白底' + " "
                    }
                })
                console.log(m_text)
                whiteimg_Fun.alert_text_image.value.text = m_text
                whiteimg_Fun.alert_text_image.value.image_url = url;
                whiteimg_Fun.check_load.value = false;// 检测load状态关闭

            }

        })

    }


}

// 视频video
export const video_Fun={

    PicList:ref([]),

    // 删除视频
    del:()=>{
        video_Fun.PicList.value.length = 0;
    },

    // 添加视频
    add:(data)=>{
        console.log(data)
        var obj = data[0]
        var material_type = obj.material_type; // 对象类型图片、视频

        // 判断添加素材类型：仅允许添加
        if(material_type == 'photo'){
            tool.Fun_.message('info', '请选择视频文件')
        }else if(material_type == 'video'){

            video_Fun.PicList.value.length = 0;
            video_Fun.PicList.value.push(data[0])

        }
    },
    get:()=>{

        var res = video_Fun.PicList.value;

        if(res.length >0){
            
            return res
        
        }else{
        
            return false
        
        }
    }
}

// 基础信息===========结束


// 发货地址
export const ShopAddress = reactive({

    // 发货地址是否支持
    stats:false,

    // 发货地址是否必填
    required:false,

    // 选择地址-抽屉状态
    open:false,

    // 发货地址规则
    address_rule:undefined,

    // 发货地址类型 1-单地址，2-多地址
    address_type:'1',

    // 单地址对象
    single_obj:undefined,
    // 单地址选中值
    single_value:undefined,
    // 多地址对象
    multiple_obj:undefined,
    // 多地址选中值
    multiple_value:undefined,

    // 判断发货地址是否支持、是否必填
    discernment_shop_add_dizhi:(data) =>{

        let enable = PageproductRuleOcject.value.fulfillment_rule.shipping_origin_rule.enable; // 发货地址-是否支持
        let must_select = PageproductRuleOcject.value.fulfillment_rule.shipping_origin_rule.must_select; // 发货地址-是否必填

        console.log(' 发货地址-是否必填',must_select)

        if(enable){// 如果支持
            ShopAddress.stats = enable
        }

        // 如果必填
        if(must_select){
            data.value.shipping_origin_info = {
                address:[{
                    message:'发货地址必填',
                    required:must_select,
                    trigger:'change'
                }]
            }
        }

        // 地址对象赋值
        // ShopAddress.address_rule = PageproductRuleOcject.value.fulfillment_rule.shipping_origin_rule

        // 模拟数据

        ShopAddress.address_rule =  {
                "enable": true,
                "must_select": true,
                "options": [
                    {
                        "value": "1",
                        "name": "单一发货地",
                        "options": [
                            {"value":"123", "name":"浙江省杭州市余杭区XX大厦"},
                            {"value":"124", "name":"浙江省杭州市x西湖区YY中心"}
                        ]
                    },
                    {
                        "value": "2",
                        "name": "多发货地组合",
                        "options":[
                            {"value":"321", "name":"浙江省杭州市多仓"}
                        ]
                    }
                ]
        }
        
        // 单地址对象赋值
        ShopAddress.single_obj = ShopAddress.address_rule.options.find(item => item.value === '1');
        // 多地址对象赋值
        ShopAddress.multiple_obj = ShopAddress.address_rule.options.find(item => item.value === '2');

    },

    // 开启 选择地址方法
    selectFunction:()=>{
        ShopAddress.open = true;
    },

    // 关闭 选择地址
    closedFunction:()=>{
        ShopAddress.open = false;
    },

    // 确认-验证是否选择值-获取值-将值同步到页面-同步到数据对象
    confirm:()=>{

        // 获取发货类型1=单个发货地址 2=多个发货地址

        // 验证是否选中
        if(ShopAddress.address_type === '1'){ // 单个发货地址
            
            if(ShopAddress.single_value){
                
                let v = ShopAddress.single_value
                
                let res = ShopAddress.single_obj.options.find(item => item.value === v);

                console.log(ShopAddress.single_value,res) // 选中值

                // 赋值到表单
                formState.shipping_origin_info.address = res.name;
                formState.shipping_origin_info.shipping_origin_type = ShopAddress.address_type;
                formState.shipping_origin_info.shipping_origin_id = res.value;

                ShopAddress.open = false;// 关闭抽屉

            }else{

                tool.Fun_.message('info','请选择发货地址')
            
            }

        }else if(ShopAddress.address_type==='2'){ // 多个发货地址

            if(ShopAddress.multiple_value){

                let v = ShopAddress.multiple_value;

                let res = ShopAddress.multiple_obj.options.find(item => item.value === v);

                console.log(ShopAddress.multiple_value, res) // 选中值

                // 赋值到表单
                formState.shipping_origin_info.address = res.name;
                formState.shipping_origin_info.shipping_origin_type = ShopAddress.address_type;
                formState.shipping_origin_info.shipping_origin_id = res.value;

                ShopAddress.open = false; // 关闭抽屉

            }else{

                tool.Fun_.message('info','请选择发货地址')
            
            }

        }

    }


})
