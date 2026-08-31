// 发布商品 ======  商品属性方法
import { reactive,ref } from "vue";
import { 
  PageproductRuleOcject,CATE
} from '@/assets/douyinshop/productmanagement/Add';
import * as TOOL from '@/assets/JS_Model/tool';
import * as utils from '@/assets/JS_Model/public_model';
import axios from 'axios';
const tool = new TOOL.TOOL()            // 工具方法
const API = new utils.A_Patch()         // 请求接口地址合集


export const format = ref([])    // 商品属性结构数据：：渲染表单格式
export const form_ref = ref()    // 表单数据绑定验证对象:
export const format_formRef = reactive({}) // 数据绑定对象
export const category_property_pics = ref(undefined)// 吊牌-水洗标
export const diy_name =ref()// 自定义【面料材质】的名称

// 属性方法调用
export const FORMAT = reactive({


    // 请求属性:加载到列表
    loadFormat:async()=>{

        var cate_id = CATE.cate_value.value // 获取分类ID

        // 请求类目对应的属性值
        var res = await axios.post(API.AppSrtoreAPI.dou_product.format, {
            "category_leaf_id":cate_id
        })

        var data_list = res.data.data.data; // 属性值列表

        Object.keys(CATE.format_formRef).forEach(key => delete CATE.format_formRef[key]); // 清空

        // 加载属性结构
        data_list.forEach((obj,index)=>{
            
            console.log(obj.property_name, obj)

            // 添加品牌无品牌选项
            var property_name = obj.property_name

            if(property_name == '品牌'){

                var No_brand_obj = {
                    "value_id": 596120136,
                    "sequence": 0,
                    "name": "无品牌",
                    "value": "596120136"
                }

                obj.options.push(No_brand_obj)
            
            }
            // 无品牌添加结束

            var type = obj.type; // 属性标签

            if(type == 'select'){// 单选

                CATE.format_formRef[obj.property_id] = undefined;

            }else if(type == 'multi_select'){ // 多选

                CATE.format_formRef[obj.property_id] = undefined;

            }else if(type == 'text'){ // 文本

                CATE.format_formRef[obj.property_id] = undefined;
            
            }else if(type == 'multi_value_measure'){// 度量衡-多选-材质属性

                CATE.format_formRef[obj.property_id] = [{}];

            }else if(type =='measure'){// 度量衡-单选
                
                const measure_Data= {} // 绑定表单dui像

                obj.measure_templates[0].value_modules.forEach(item=>{
                    var mo_obj = {}
                    mo_obj.module_id = item.module_id;
                    mo_obj.prefix = item.prefix;
                    mo_obj.suffix = item.suffix;
                    mo_obj.value = '';
                    if(item.units.length >0){
                        mo_obj.unit_id = item.units[0].unit_id;
                        mo_obj.op = item.units;
                    }
                    measure_Data[item.module_id] = mo_obj;

                })

                CATE.format_formRef[obj.property_id] = measure_Data;

            }else if(type =='timestamp'){// - 时间戳timestamp

                CATE.format_formRef[obj.property_id] = undefined;

            }else if(type =='timerange'){// - 时间段timerange

                CATE.format_formRef[obj.property_id] = undefined;

            }

        })

        CATE.format.value = res.data.data.data;

    },


    // 单选-支持自定义
    // 多选
    // 文本
    // 度量衡-单值
    // 度量衡-多值


})

// 智能填充

// 洗水标方法

// 面料材质方法

// 品牌选择方法

// 获取属性
export const GETFORMATEDATA = reactive({
    
    // 获取水洗标&吊牌

    // 获取面料属性

    // 获取其它属性

})